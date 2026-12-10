import net from "node:net";
import tls from "node:tls";

class SmtpChannel {
  constructor(socket) {
    this.socket = socket;
    this.buffer = "";
    this.lines = [];
    this.waiters = [];
    socket.setEncoding("utf8");
    this.onData = (chunk) => {
      this.buffer += chunk;
      let newline;
      while ((newline = this.buffer.indexOf("\r\n")) >= 0) {
        const line = this.buffer.slice(0, newline);
        this.buffer = this.buffer.slice(newline + 2);
        const waiter = this.waiters.shift();
        if (waiter) waiter(line); else this.lines.push(line);
      }
    };
    this.onError = () => this.rejectAll();
    this.onClose = () => this.rejectAll();
    socket.on("data", this.onData);
    socket.on("error", this.onError);
    socket.on("close", this.onClose);
  }
  rejectAll() { for (const reject of this.waiters.splice(0)) reject(null); }
  line() {
    if (this.lines.length) return Promise.resolve(this.lines.shift());
    return new Promise((resolve, reject) => this.waiters.push((line) => line === null ? reject(new Error("SMTP connection closed")) : resolve(line)));
  }
  async response() {
    const first = await this.line();
    const match = first.match(/^(\d{3})([ -])/);
    if (!match) throw new Error("Invalid SMTP response");
    const code = Number(match[1]);
    let response = first;
    if (match[2] === "-") {
      for (;;) { const next = await this.line(); response += `\n${next}`; if (next.startsWith(`${code} `)) break; }
    }
    return { code, response };
  }
  command(value, expected) { this.socket.write(`${value}\r\n`); return this.response().then(({ code }) => { if (!expected.includes(code)) throw new Error("SMTP command rejected"); }); }
  async data(value) {
    this.socket.write(`${value.replace(/(^|\r\n)\./g, "$1..")}\r\n.\r\n`);
    const { code } = await this.response();
    if (code !== 250) throw new Error("SMTP delivery rejected");
  }
  close() { this.socket.end("QUIT\r\n"); }
  detach() { this.socket.removeListener("data", this.onData); this.socket.removeListener("error", this.onError); this.socket.removeListener("close", this.onClose); }
}

export function validateSmtpConfiguration(env = process.env) {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM_EMAIL, SMTP_FROM_NAME } = env;
  const supplied = [SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM_EMAIL, SMTP_FROM_NAME].filter((value) => String(value || "").trim()).length;
  if (supplied === 0) return { configured: false, valid: false, reason: "missing" };
  if (supplied !== 7) return { configured: true, valid: false, reason: "incomplete" };
  const port = Number(SMTP_PORT);
  const secure = String(SMTP_SECURE).toLowerCase();
  const host = String(SMTP_HOST).trim().toLowerCase();
  if (!Number.isInteger(port) || ![465, 587].includes(port) || !["true", "false"].includes(secure)) return { configured: true, valid: false, reason: "invalid" };
  if ((port === 465 && secure !== "true") || (port === 587 && secure !== "false")) return { configured: true, valid: false, reason: "invalid" };
  if (host !== "smtp.gmail.com" || !String(SMTP_USER).trim() || !String(SMTP_PASS).trim() || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(String(SMTP_FROM_EMAIL).trim()) || /[\r\n]/.test(String(SMTP_FROM_NAME))) return { configured: true, valid: false, reason: "invalid" };
  return { configured: true, valid: true, config: { host, port, secure: secure === "true", user: SMTP_USER, pass: SMTP_PASS, from: String(SMTP_FROM_EMAIL).trim(), fromName: String(SMTP_FROM_NAME).trim() } };
}

function smtpConfig() {
  const validation = validateSmtpConfiguration();
  return validation.valid ? validation.config : null;
}

function connect(config) {
  return new Promise((resolve, reject) => {
    const socket = config.secure ? tls.connect({ host: config.host, port: config.port, servername: config.host }) : net.connect({ host: config.host, port: config.port });
    socket.setTimeout(20000, () => socket.destroy(new Error("SMTP timeout")));
    socket.once("error", reject);
    socket.once(config.secure ? "secureConnect" : "connect", () => { socket.removeListener("error", reject); resolve(socket); });
  });
}

async function openAuthenticatedChannel(config, clientName) {
  let channel;
  try {
    channel = new SmtpChannel(await connect(config));
    const greeting = await channel.response();
    if (greeting.code !== 220) throw new Error("SMTP unavailable");
    await channel.command(`EHLO ${clientName}`, [250]);
    if (!config.secure) {
      await channel.command("STARTTLS", [220]);
      channel.socket.pause();
      channel.detach();
      const secureSocket = tls.connect({ socket: channel.socket, servername: config.host });
      secureSocket.setTimeout(20000, () => secureSocket.destroy(new Error("SMTP timeout")));
      await new Promise((resolve, reject) => { secureSocket.once("secureConnect", resolve); secureSocket.once("error", reject); });
      channel = new SmtpChannel(secureSocket);
      await channel.command(`EHLO ${clientName}`, [250]);
    }
    await channel.command("AUTH LOGIN", [334]);
    await channel.command(Buffer.from(config.user).toString("base64"), [334]);
    await channel.command(Buffer.from(config.pass).toString("base64"), [235]);
    return channel;
  } catch (error) {
    channel?.close();
    throw error;
  }
}

export async function verifySmtpConnection() {
  const validation = validateSmtpConfiguration();
  if (!validation.valid) throw new Error("SMTP_UNCONFIGURED");
  const channel = await openAuthenticatedChannel(validation.config, "vorldxreach.local");
  channel.close();
}

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }

export function buildAdminCredentialsEmail({ email, name, password, loginUrl }) {
  const safeName = escapeHtml(name || "Administrator");
  const safeEmail = escapeHtml(email);
  const safePassword = escapeHtml(password);
  const safeLoginUrl = escapeHtml(loginUrl);
  return {
    subject: "Your VorldX Reach Admin login credentials",
    text: `Hello ${name || "Administrator"}, your VorldX Reach Admin account is ready. Login email: ${email}. Temporary password: ${password}. Sign in at ${loginUrl}. You can change your password anytime from Profile > Security. Never share your password.`,
    html: `<!doctype html><html><body style="margin:0;background:#050607;color:#f4f5f7;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#050607;padding:36px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#0b0e11;border:1px solid #173348;border-radius:18px;padding:36px"><tr><td><div style="font-size:24px;font-weight:700;color:#f4f5f7">Vorld<span style="color:#188ae5">X</span> <span style="color:#ffc425">Reach</span></div><p style="margin:30px 0 8px;color:#ffc425;font-size:12px;font-weight:700;letter-spacing:2px">ADMIN ACCOUNT READY</p><h1 style="font-size:26px;margin:0 0 14px">Welcome, ${safeName}</h1><p style="color:#aeb8c2;line-height:1.7">Your VorldX Reach Admin account is ready. Use these credentials to sign in:</p><div style="margin:22px 0;padding:16px;border:1px solid #173348;border-radius:12px;color:#aeb8c2;line-height:1.8"><b style="color:#f4f5f7">Login email:</b> ${safeEmail}<br><b style="color:#f4f5f7">Temporary password:</b> <span style="font-family:monospace;color:#ffc425">${safePassword}</span></div><p style="margin:28px 0"><a href="${safeLoginUrl}" style="display:inline-block;background:#ffc425;color:#111;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:999px">Open Admin Login</a></p><p style="color:#aeb8c2;line-height:1.7">You can change this temporary password anytime from Profile &gt; Security. Never share it. If you did not expect this account, contact the VorldX Reach Main Admin and do not sign in.</p><p style="color:#77818b;font-size:12px">VorldX Reach Admin Security</p></td></tr></table></td></tr></table></body></html>`,
  };
}

export async function sendAdminCredentials({ email, name, password }) {
  const config = smtpConfig();
  if (!config) throw new Error("SMTP_UNCONFIGURED");
  const baseUrl = String(process.env.WEB_BASE_URL || process.env.WEB_ORIGINS?.split(",")[0] || "").trim().replace(/\/$/, "");
  let parsedBase;
  try { parsedBase = new URL(baseUrl); } catch { throw new Error("WEB_BASE_URL_INVALID"); }
  if (!/^https?:$/.test(parsedBase.protocol) || (parsedBase.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(parsedBase.hostname))) throw new Error("WEB_BASE_URL_INVALID");
  const { subject, text, html } = buildAdminCredentialsEmail({ email, name, password, loginUrl: `${baseUrl}/admin` });
  let channel;
  try {
    channel = await openAuthenticatedChannel(config, parsedBase.hostname);
    await channel.command(`MAIL FROM:<${config.from}>`, [250]);
    await channel.command(`RCPT TO:<${email}>`, [250, 251]);
    await channel.command("DATA", [354]);
    const boundary = `vorldx-${Math.random().toString(16).slice(2)}`;
    const message = [`From: ${config.fromName} <${config.from}>`, `To: ${email}`, `Subject: ${subject}`, "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${boundary}"`, "", `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: 8bit", "", text, `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: 8bit", "", html, `--${boundary}--`, ""].join("\r\n");
    await channel.data(message);
  } finally { channel?.close(); }
}

export async function sendPasswordResetOtp({ email, name, otp }) {
  const config = smtpConfig();
  if (!config) throw new Error("SMTP_UNCONFIGURED");
  const safeName = escapeHtml(name || "Administrator");
  const html = `<!doctype html><html><body style="margin:0;background:#050607;color:#f4f5f7;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#050607;padding:36px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#0b0e11;border:1px solid #173348;border-radius:18px;padding:36px"><tr><td><div style="font-size:24px;font-weight:700;color:#f4f5f7">Vorld<span style="color:#188ae5">X</span> <span style="color:#ffc425">Reach</span></div><p style="margin:30px 0 8px;color:#ffc425;font-size:12px;font-weight:700;letter-spacing:2px">PASSWORD RESET</p><h1 style="font-size:26px;margin:0 0 14px">Verify your email</h1><p style="color:#aeb8c2;line-height:1.7">Hello ${safeName}, use this one-time code to reset your Admin password:</p><p style="margin:24px 0;padding:18px;text-align:center;border:1px solid #173348;border-radius:12px;color:#ffc425;font-size:32px;font-weight:700;letter-spacing:8px">${otp}</p><p style="color:#aeb8c2;line-height:1.7">This code expires in 5 minutes and can only be used once. If you did not request a password reset, ignore this email and your password will remain unchanged.</p><p style="color:#77818b;font-size:12px">VorldX Reach Admin Security</p></td></tr></table></td></tr></table></body></html>`;
  const text = `Hello ${name || "Administrator"}, your VorldX Reach password reset code is ${otp}. It expires in 5 minutes and can only be used once. If you did not request this, ignore this email.`;
  let channel;
  try {
    channel = await openAuthenticatedChannel(config, "vorldxreach.local");
    await channel.command(`MAIL FROM:<${config.from}>`, [250]);
    await channel.command(`RCPT TO:<${email}>`, [250, 251]);
    await channel.command("DATA", [354]);
    const boundary = `vorldx-${Math.random().toString(16).slice(2)}`;
    const message = [`From: ${config.fromName} <${config.from}>`, `To: ${email}`, "Subject: Your VorldX Reach password reset code", "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${boundary}"`, "", `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: 8bit", "", text, `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: 8bit", "", html, `--${boundary}--`, ""].join("\r\n");
    await channel.data(message);
  } finally { channel?.close(); }
}
