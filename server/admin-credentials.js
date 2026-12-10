import { randomInt } from "node:crypto";

export const passwordPolicyValid = (password) => typeof password === "string" && password.length >= 14 && password.length <= 256 && !/[\u0000-\u001F\u007F]/.test(password) && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

export function validateAdminCredentialsInput(input) {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = input?.password;
  const confirmPassword = input?.confirmPassword;
  if (!name || name.length > 160 || /[\u0000-\u001F\u007F]/.test(name)) return { error: "Enter a valid full name with at most 160 characters." };
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Enter a valid email address." };
  if (!passwordPolicyValid(password)) return { error: "Use at least 14 characters with uppercase, lowercase, a number, and a symbol." };
  if (typeof confirmPassword !== "string" || password !== confirmPassword) return { error: "The passwords do not match." };
  return { value: { name, email, password } };
}

export function validatePasswordChangeInput(input) {
  const currentPassword = typeof input?.currentPassword === "string" ? input.currentPassword : "";
  const newPassword = input?.newPassword;
  const confirmPassword = input?.confirmPassword;
  if (!currentPassword || currentPassword.length > 256) return { error: "Enter your current password." };
  if (!passwordPolicyValid(newPassword)) return { error: "Use at least 14 characters with uppercase, lowercase, a number, and a symbol." };
  if (typeof confirmPassword !== "string" || newPassword !== confirmPassword) return { error: "New password and confirmation do not match." };
  return { value: { currentPassword, newPassword } };
}

export function generateTemporaryPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=?";
  const characters = ["A", "a", "7", "!"];
  for (let index = 0; index < 28; index += 1) characters.push(alphabet[randomInt(alphabet.length)]);
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const other = randomInt(index + 1);
    [characters[index], characters[other]] = [characters[other], characters[index]];
  }
  return characters.join("");
}

export function invitedAdminAccountData({ id, adminId, email, name, credentials }) {
  return { ...credentials, id, adminId, email, name, phone: "", roleTitle: "Invited Admin", accountRole: "INVITED_ADMIN", accountStatus: "ACTIVE", invitationDate: new Date(), mustChangePassword: false };
}
