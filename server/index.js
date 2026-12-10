import { randomBytes, randomInt, randomUUID, scrypt as scryptCallback, timingSafeEqual, createHmac, createSign, createHash } from "node:crypto";
import { promisify } from "node:util";
import express from "express";
import { PrismaClient } from "./generated/prisma-admin-presence/index.js";
import { sendAdminCredentials, sendPasswordResetOtp, validateSmtpConfiguration, verifySmtpConnection } from "./admin-mail.js";
import { generateTemporaryPassword, invitedAdminAccountData, passwordPolicyValid, validateAdminCredentialsInput, validatePasswordChangeInput } from "./admin-credentials.js";
import { adminSessionPrincipal, exchangeGoogleAuthorizationCode, googleAuthorizationUrl, googleOAuthConfiguration, GoogleOAuthError, hasAdminPermission, isAuthorizedGoogleAdmin, verifyGoogleIdToken } from "./google-oauth.js";
import { canReceiveNotification, publicRequestNotificationType } from "./notification-policy.js";
import { createPasswordResetHandlers } from "./password-reset.js";
import { buildSitemapXml } from "./sitemap.js";

const scrypt = promisify(scryptCallback);
const app = express();
const port = Number(process.env.PORT || 4000);
const origins = (process.env.WEB_ORIGINS || "http://localhost:5173").split(",").map((v) => v.trim().replace(/\/$/, "")).filter(Boolean);
const cookieSecure = process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production";
const cookieSameSite = String(process.env.COOKIE_SAME_SITE || "Lax").toLowerCase();
const trustProxyHops = process.env.TRUST_PROXY_HOPS === undefined ? 0 : Number(process.env.TRUST_PROXY_HOPS);
const db = new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"] });
const rateLimitCleanupIntervalMs = 10 * 60_000;
let lastRateLimitCleanup = 0;

function validateSecurityConfiguration() {
  if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0 || trustProxyHops > 5) throw new Error("TRUST_PROXY_HOPS must be an integer between 0 and 5.");
  app.set("trust proxy", trustProxyHops);
  if (!["lax", "strict", "none"].includes(cookieSameSite)) throw new Error("COOKIE_SAME_SITE must be Lax, Strict, or None.");
  if (cookieSameSite === "none" && !cookieSecure) throw new Error("SameSite=None cookies require COOKIE_SECURE=true.");
  if (process.env.NODE_ENV === "production") {
    if (!origins.length) throw new Error("WEB_ORIGINS must contain the production frontend origin.");
    for (const origin of origins) {
      let parsed;
      try { parsed = new URL(origin); } catch { throw new Error("WEB_ORIGINS must contain valid HTTPS origins only in production."); }
      if (parsed.protocol !== "https:" || parsed.origin !== origin.replace(/\/$/, "") || parsed.pathname !== "/" || parsed.search || parsed.hash) throw new Error("WEB_ORIGINS must contain valid HTTPS origins only in production.");
    }
  }
}

async function generateAdminId(client = db) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const adminId = `VRX-Admin-${randomInt(1000, 10000)}`;
    const existing = await client.admin.findUnique({ where: { adminId }, select: { id: true } });
    if (!existing) return adminId;
  }
  throw new Error("Could not generate a unique Admin ID. Try again.");
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin) res.setHeader("Vary", "Origin");
  if (origin && origins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-CSRF-Token");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
  if (process.env.NODE_ENV === "production") res.setHeader("Strict-Transport-Security", "max-age=15552000");
  res.setHeader("Cache-Control", "no-store");
  next();
});
function parseMultipart(buffer, boundary) {
  const fields = {};
  const files = [];
  for (const part of buffer.toString("latin1").split(`--${boundary}`).slice(1, -1)) {
    const splitAt = part.indexOf("\r\n\r\n");
    if (splitAt < 0) continue;
    const headers = part.slice(0, splitAt);
    const content = part.slice(splitAt + 4).replace(/\r\n$/, "");
    const name = headers.match(/name="([^"]+)"/i)?.[1];
    const filename = headers.match(/filename="([^"]*)"/i)?.[1];
    if (!name) continue;
    if (filename !== undefined) {
      const contentType = headers.match(/content-type:\s*([^\r\n]+)/i)?.[1]?.trim().toLowerCase() || "application/octet-stream";
      files.push({ fieldName: name, filename, contentType, data: Buffer.from(content, "latin1") });
    } else fields[name] = Buffer.from(content, "latin1").toString("utf8");
  }
  return { fields, files };
}
function isDocxDocument(buffer) {
  const endRecord = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (endRecord < 0 || endRecord + 22 > buffer.length) return false;
  const directoryOffset = buffer.readUInt32LE(endRecord + 16);
  const directorySize = buffer.readUInt32LE(endRecord + 12);
  if (directoryOffset + directorySize > endRecord) return false;
  const entries = new Set();
  for (let offset = directoryOffset; offset + 46 <= directoryOffset + directorySize;) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) return false;
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    if (offset + 46 + nameLength + extraLength + commentLength > buffer.length) return false;
    entries.add(buffer.subarray(offset + 46, offset + 46 + nameLength).toString("utf8"));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries.has("[Content_Types].xml") && entries.has("word/document.xml");
}
const validHttpUrl = (value) => { try { const url = new URL(String(value)); return ["https:", "http:"].includes(url.protocol) && Boolean(url.hostname); } catch { return false; } };
const maxApplicationFileBytes = Math.min(20, Math.max(1, Number(process.env.APPLICATION_MAX_FILE_MB) || 5)) * 1024 * 1024;
function validateApplicationFile(file, maxBytes) {
  if (!file?.filename || !file.data.length || file.data.length > maxBytes) return "File is empty or exceeds the configured size limit.";
  const extension = file.filename.toLowerCase().split(".").pop();
  const valid = {
    pdf: file.data.subarray(0, 5).toString("ascii") === "%PDF-" && file.contentType === "application/pdf",
    doc: file.data.subarray(0, 8).equals(Buffer.from("D0CF11E0A1B11AE1", "hex")) && ["application/msword", "application/octet-stream"].includes(file.contentType),
    docx: file.data.subarray(0, 2).toString("ascii") === "PK" && isDocxDocument(file.data) && ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/octet-stream"].includes(file.contentType),
  };
  return valid[extension] ? "" : "File must be a valid PDF, DOC, or DOCX document.";
}
function cleanText(value, max = 2000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function cleanStringList(value, maxCount = 40) { return Array.isArray(value) ? value.slice(0, maxCount).map(v => cleanText(v, 160)).filter(Boolean) : []; }
function normalizeEducation(value) { return Array.isArray(value) ? value.slice(0, 10).map(item => ({ qualification: cleanText(item?.qualification, 120), course: cleanText(item?.course, 160), specialization: cleanText(item?.specialization, 160), institution: cleanText(item?.institution, 200), passingYear: cleanText(item?.passingYear, 4), score: cleanText(item?.score, 40), additionalQualification: cleanText(item?.additionalQualification, 1000) })) : []; }
function normalizeExperience(value) {
  const type = value?.type === "Experienced" ? "Experienced" : value?.type === "Fresher" ? "Fresher" : "";
  const workHistory = Array.isArray(value?.workHistory) ? value.workHistory.slice(0, 10).map(item => ({ company: cleanText(item?.company, 200), title: cleanText(item?.title, 160), duration: cleanText(item?.duration, 100), responsibilities: cleanText(item?.responsibilities, 2000) })) : [];
  return { type, internshipTraining: cleanText(value?.internshipTraining, 2000), totalExperience: cleanText(value?.totalExperience, 80), currentCompany: cleanText(value?.currentCompany, 200), previousJobTitle: cleanText(value?.previousJobTitle, 160), responsibilities: cleanText(value?.responsibilities, 3000), currentSalary: cleanText(value?.currentSalary, 100), expectedSalary: cleanText(value?.expectedSalary, 100), noticePeriod: cleanText(value?.noticePeriod, 100), workHistory };
}
function normalizeSkills(value) { return { primarySkills: cleanStringList(value?.primarySkills), professionalSkills: cleanStringList(value?.professionalSkills), tools: cleanStringList(value?.tools), languages: cleanStringList(value?.languages), certifications: cleanText(value?.certifications, 2000), strengths: cleanText(value?.strengths, 2000), additionalInformation: cleanText(value?.additionalInformation, 3000) }; }
app.get("/api/public/jobs/:jobId/application-form", async (req, res, next) => {
  try {
    const id = toId(req.params.jobId); if (!id) return fail(res, 404, "Job posting not found.");
    const job = await db.job.findFirst({ where: { id, status: "Published" }, select: { id: true, title: true, department: true, location: true, employmentType: true, applicationMethod: true, applicationDeadline: true } });
    if (!job || !["WEBSITE", "BOTH"].includes(job.applicationMethod) || !acceptingBeforeDeadline(job.applicationDeadline)) return fail(res, 404, "This job is not accepting website applications.");
    res.json({ job, formVersion: "1.0", maxFileSizeBytes: maxApplicationFileBytes });
  } catch (err) { next(err); }
});
app.post("/api/public/jobs/:jobId/applications", rateLimit("job-application", 8, 60 * 60_000, "Too many application attempts. Try again later."), express.raw({ type: "multipart/form-data", limit: maxApplicationFileBytes + 16 * 1024 * 1024 }), async (req, res, next) => {
  try {
    if (!Buffer.isBuffer(req.body)) return fail(res, 400, "Submit the application as multipart form data.");
    const boundary = req.get("content-type")?.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!boundary) return fail(res, 400, "Invalid application form data.");
    const { fields, files } = parseMultipart(req.body, boundary[1] || boundary[2]);
    if (!fields.application || fields.application.length > 100000) return fail(res, 400, "Application details are missing or too large.");
    let data;
    try { data = JSON.parse(fields.application); } catch { return fail(res, 400, "Application details are invalid."); }
    const rawPersonal = data?.personalInformation || {};
    const personal = {
      name: cleanText(rawPersonal.name, 160), email: cleanText(rawPersonal.email, 254).toLowerCase(), phone: cleanText(rawPersonal.phone, 40),
      alternatePhone: cleanText(rawPersonal.alternatePhone, 40), dateOfBirth: cleanText(rawPersonal.dateOfBirth, 20), gender: cleanText(rawPersonal.gender, 80),
      city: cleanText(rawPersonal.city, 120), state: cleanText(rawPersonal.state, 120), address: cleanText(rawPersonal.address, 1000),
      linkedin: cleanText(rawPersonal.linkedin, 500), portfolio: cleanText(rawPersonal.portfolio, 500),
    };
    const name = personal.name, email = personal.email, phone = personal.phone, alternatePhone = personal.alternatePhone;
    const phoneValid = value => !value || (value.replace(/[^0-9]/g, "").length >= 7 && value.replace(/[^0-9]/g, "").length <= 15);
    if (!validString(name, 160) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !phoneValid(phone) || !phoneValid(alternatePhone) || !validString(cleanText(personal.city, 120)) || !validString(cleanText(personal.state, 120))) return fail(res, 400, "Complete the required personal information using a valid email and phone number.");
    for (const field of ["linkedin", "portfolio"]) if (personal[field] && !validHttpUrl(personal[field])) return fail(res, 400, `Enter a valid ${field === "linkedin" ? "LinkedIn" : "portfolio"} URL.`);
    if (personal.dateOfBirth && Number.isNaN(new Date(personal.dateOfBirth).valueOf())) return fail(res, 400, "Date of birth is invalid.");
    const education = normalizeEducation(data.educationDetails);
    if (!education.length || education.some(item => !item.qualification || !item.course || !item.institution || !/^\d{4}$/.test(item.passingYear) || !item.score)) return fail(res, 400, "Complete the required qualification, course, institution, passing year, and score for at least one education record.");
    const experience = normalizeExperience(data.experienceDetails);
    if (!experience.type) return fail(res, 400, "Select Fresher or Experienced.");
    if (experience.type === "Experienced" && (!experience.totalExperience || !experience.currentCompany || !experience.previousJobTitle || !experience.noticePeriod)) return fail(res, 400, "Complete all required experience details.");
    const skills = normalizeSkills(data.skillsDetails);
    if (!skills.primarySkills.length || !skills.professionalSkills.length) return fail(res, 400, "Add at least one primary skill and one technical or professional skill.");
    const coverLetter = cleanText(data.coverLetter, 5000);
    if (data.coverLetter && String(data.coverLetter).length > 5000) return fail(res, 400, "Cover letter must be 5000 characters or fewer.");
    if (data.consent !== true) return fail(res, 400, "Confirm the accuracy and privacy consent before submitting.");
    const submissionKey = cleanText(data.submissionKey, 80);
    if (!/^[a-zA-Z0-9_-]{20,80}$/.test(submissionKey)) return fail(res, 400, "Application session expired. Refresh the form and try again.");
    const resumeFiles = files.filter(file => file.fieldName === "resume");
    const supportFiles = files.filter(file => file.fieldName === "supportingDocuments");
    if (files.some(file => !["resume", "supportingDocuments"].includes(file.fieldName))) return fail(res, 400, "Unexpected uploaded file field.");
    if (resumeFiles.length !== 1) return fail(res, 400, "Upload exactly one resume.");
    if (supportFiles.length > 3) return fail(res, 400, "Upload no more than three supporting documents.");
    const resume = resumeFiles[0];
    const resumeError = validateApplicationFile(resume, maxApplicationFileBytes);
    if (resumeError) return fail(res, 400, `Resume: ${resumeError}`);
    for (const file of supportFiles) { const error = validateApplicationFile(file, 5 * 1024 * 1024); if (error) return fail(res, 400, `Supporting document: ${error}`); }
    if (supportFiles.reduce((sum, file) => sum + file.data.length, 0) > 15 * 1024 * 1024) return fail(res, 400, "Supporting documents exceed the combined 15 MB limit.");
    const jobId = toId(req.params.jobId);
    if (!jobId) return fail(res, 404, "Job posting not found.");
    const job = await db.job.findFirst({ where: { id: jobId, status: "Published", applicationMethod: { in: ["WEBSITE", "BOTH"] } }, select: { id: true, title: true, applicationDeadline: true } });
    if (!job || !acceptingBeforeDeadline(job.applicationDeadline)) return fail(res, 404, "Job posting is not accepting website applications.");
    const existing = await db.jobApplication.findUnique({ where: { submissionKey } });
    if (existing) { if (existing.jobId !== job.id || existing.source !== "website") return fail(res, 409, "This submission key is already associated with another application."); return res.status(200).json({ ok: true, duplicate: true, applicationId: existing.id, applicationReference: existing.applicationReference }); }
    const safeName = filename => filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "document";
    const createdAt = new Date();
    const applicationReference = `VRX-APP-${createdAt.getFullYear()}-${randomBytes(8).toString("hex").toUpperCase()}`;
    try {
      const saved = await db.$transaction(async tx => {
        const application = await tx.jobApplication.create({ data: {
          id: randomUUID(), applicationReference, submissionKey, source: "website", jobId: job.id, jobTitle: job.title,
          name, email, phone, coverLetter, personalInformation: personal, educationDetails: education, experienceDetails: experience, skillsDetails: skills, formVersion: "1.0", consentAccepted: true, consentAt: createdAt, status: "New", submittedAt: createdAt, createdAt, updatedAt: createdAt, resumeName: safeName(resume.filename), resumeType: resume.contentType, resumeSize: resume.data.length, resumeData: resume.data,
          documents: supportFiles.length ? { create: supportFiles.map(file => ({ id: randomUUID(), filename: safeName(file.filename), contentType: file.contentType, size: file.data.length, data: file.data, createdAt })) } : undefined,
        } });
        await tx.auditLog.create({ data: { id: randomUUID(), type: "application.received", details: `Website application ${applicationReference} received for ${job.title}`, actor: "candidate", createdAt } });
        await createNotification(tx, { eventKey: `job-application:${application.id}`, type: "JOB_APPLICATION", title: "New Job Application Received", message: `${name} (${email}) applied for ${job.title}. Reference: ${application.applicationReference}.`, relatedEntityType: "job_application", relatedEntityId: application.id });
        return application;
      });
      res.status(201).json({ ok: true, applicationId: saved.id, applicationReference: saved.applicationReference });
    } catch (error) {
      if (error.code === "P2002") { const duplicate = await db.jobApplication.findUnique({ where: { submissionKey } }); if (duplicate?.jobId === job.id && duplicate.source === "website") return res.status(200).json({ ok: true, duplicate: true, applicationId: duplicate.id, applicationReference: duplicate.applicationReference }); }
      throw error;
    }
  } catch (err) { next(err); }
});
// A 2 MiB profile image is sent as base64 JSON, which adds roughly 33% overhead.
// A 2 MiB image becomes about 2.67 MiB when sent as base64 JSON. Leave room
// for the data URL and the other profile fields while enforcing the image
// limit separately in parseAdminProfileImage.
app.use(express.json({ limit: "4mb" }));

const demoOnboardingStatuses = ["NEW", "UNDER_REVIEW", "CONTACTED", "DEMO_SCHEDULED", "COMPLETED", "REJECTED"];
const demoOnboardingTypes = ["BOOK_DEMO", "GET_STARTED", "CONTACT"];
const demoOnboardingRateLimit = rateLimit("demo-onboarding", 8, 60 * 60_000, "Too many requests. Please try again later.");
function demoOnboardingWhere(query) {
  const where = {};
  if (demoOnboardingTypes.includes(query.type)) where.requestType = query.type;
  if (demoOnboardingStatuses.includes(query.status)) where.status = query.status;
  const from = /^\d{4}-\d{2}-\d{2}$/.test(String(query.from || "")) ? new Date(`${query.from}T00:00:00.000Z`) : null;
  const to = /^\d{4}-\d{2}-\d{2}$/.test(String(query.to || "")) ? new Date(`${query.to}T23:59:59.999Z`) : null;
  if (from || to) where.submittedAt = { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) };
  const term = cleanText(query.q, 120);
  if (term) where.OR = ["referenceNumber", "name", "email", "phone", "company"].map(field => ({ [field]: { contains: term, mode: "insensitive" } }));
  return where;
}
function invalidDemoOnboardingFilter(query) {
  if (query.type && query.type !== "All" && !demoOnboardingTypes.includes(String(query.type))) return "Invalid request type filter.";
  if (query.status && query.status !== "All" && !demoOnboardingStatuses.includes(String(query.status))) return "Invalid status filter.";
  for (const key of ["from", "to"]) if (query[key] && (!/^\d{4}-\d{2}-\d{2}$/.test(String(query[key])) || Number.isNaN(Date.parse(`${query[key]}T00:00:00.000Z`)))) return "Enter valid date filters.";
  if (query.from && query.to && String(query.from) > String(query.to)) return "The start date must be before the end date.";
  return "";
}
const csvCell = value => {
  let text = value == null ? "" : String(value);
  if (/^[\s\u0000-\u001f]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};
app.post("/api/public/demo-onboarding-requests", demoOnboardingRateLimit, async (req, res, next) => {
  try {
    const input = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const requestType = input.requestType;
    const source = input.responses && typeof input.responses === "object" && !Array.isArray(input.responses) ? input.responses : null;
    if (!demoOnboardingTypes.includes(requestType) || !source) return fail(res, 400, "This request is incomplete or invalid.");
    const allowedByType = {
      BOOK_DEMO: ["name", "email", "company", "team", "motion", "focus"],
      GET_STARTED: ["name", "email", "company", "team", "motion", "focus"],
      CONTACT: ["name", "email", "topic", "message"],
    };
    const allowed = allowedByType[requestType];
    if (Object.keys(source).some(key => !allowed.includes(key))) return fail(res, 400, "Unexpected form fields were submitted.");
    const limits = { name: 80, email: 254, company: 80, team: 16, motion: 80, focus: 600, topic: 80, message: 800 };
    if (Object.entries(source).some(([key, value]) => typeof value !== "string" || value.length > limits[key])) return fail(res, 400, "One or more form fields contain invalid or oversized text.");
    const responses = Object.fromEntries(allowed.map(key => [key, cleanText(source[key], limits[key])]));
    const { name, email } = responses;
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, "Complete all required fields using valid information.");
    if (requestType === "CONTACT") {
      if (!["Product questions", "Pipeline and stage design", "Campaign attribution", "Follow-up cadences", "Analytics and reporting", "Feedback about this preview"].includes(responses.topic) || responses.message.length < 12) return fail(res, 400, "Choose a valid topic and enter a message of at least 12 characters.");
    } else {
      const { company, team, motion, focus } = responses;
      if (company.length < 2 || !["Just me", "2-5", "6-15", "16-40", "41+"].includes(team) || focus.length < 12) return fail(res, 400, "Complete all required fields using valid information.");
      if (motion && !["Inbound enquiries", "Outbound prospecting", "Both inbound and outbound", "Partner or reseller led", "Not selling yet"].includes(motion)) return fail(res, 400, "Choose a valid selling motion.");
    }
    const submissionKey = cleanText(input.submissionKey, 80);
    if (!/^[a-zA-Z0-9_-]{20,80}$/.test(submissionKey)) return fail(res, 400, "Form session expired. Refresh the page and try again.");
    const existing = await db.demoOnboardingRequest.findUnique({ where: { submissionKey }, select: { id: true, referenceNumber: true, requestType: true } });
    if (existing) return existing.requestType === requestType ? res.status(200).json({ ok: true, duplicate: true, referenceNumber: existing.referenceNumber }) : fail(res, 409, "This form submission key has already been used.");
    const now = new Date();
    let referenceNumber;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      referenceNumber = `VRX-REQ-${now.getFullYear()}-${randomInt(100000, 1000000)}`;
      if (!(await db.demoOnboardingRequest.findUnique({ where: { referenceNumber }, select: { id: true } }))) break;
      referenceNumber = null;
    }
    if (!referenceNumber) return fail(res, 503, "Could not create a request reference. Please try again.");
    const id = randomUUID();
    const saved = await db.$transaction(async tx => {
      const record = await tx.demoOnboardingRequest.create({ data: { id, referenceNumber, submissionKey, requestType, name, email: email.toLowerCase(), company: responses.company || "", phone: "", responses, status: "NEW", submittedAt: now, createdAt: now, updatedAt: now } });
      await tx.demoOnboardingStatusHistory.create({ data: { id: randomUUID(), requestId: id, oldStatus: null, newStatus: "NEW", changedBy: "public visitor", createdAt: now } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "demo_onboarding.received", details: `${requestType} ${referenceNumber} received`, actor: "public visitor", createdAt: now } });
      const requestLabel = { BOOK_DEMO: "Book a Demo", GET_STARTED: "Get Started", CONTACT: "Contact Enquiry" }[requestType];
      const notificationType = publicRequestNotificationType(requestType);
      await createNotification(tx, { eventKey: `public-request:${id}`, type: notificationType, title: `New ${requestLabel} Received`, message: `${name} (${email}) submitted ${referenceNumber}.`, relatedEntityType: "demo_onboarding_request", relatedEntityId: id });
      return record;
    });
    res.status(201).json({ ok: true, referenceNumber: saved.referenceNumber });
  } catch (err) {
    if (err?.code === "P2002" && req.body?.submissionKey) {
      const duplicate = await db.demoOnboardingRequest.findUnique({ where: { submissionKey: cleanText(req.body.submissionKey, 80) }, select: { referenceNumber: true } });
      if (duplicate) return res.status(200).json({ ok: true, duplicate: true, referenceNumber: duplicate.referenceNumber });
    }
    next(err);
  }
});

const cookieOptions = (maxAge) => ({ httpOnly: true, secure: cookieSecure, sameSite: cookieSameSite, path: "/", ...(maxAge ? { maxAge } : {}) });
const parseCookies = (req) => {
  const cookies = Object.create(null);
  const duplicates = new Set();
  for (const part of (req.headers.cookie || "").split(";")) {
    const separator = part.indexOf("=");
    if (separator <= 0) continue;
    const name = part.slice(0, separator).trim();
    if (!name) continue;
    if (Object.hasOwn(cookies, name)) { duplicates.add(name); continue; }
    try { cookies[name] = decodeURIComponent(part.slice(separator + 1).trim()); }
    catch { duplicates.add(name); }
  }
  for (const name of duplicates) cookies[name] = "";
  return cookies;
};
const fail = (res, status, error) => res.status(status).json({ error });
const validString = (v, max = 3000) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const toId = (id) => typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id) ? id : null;
const idView = (doc) => { if (!doc) return doc; const { extra, ...fields } = doc; return { ...(extra && typeof extra === "object" && !Array.isArray(extra) ? extra : {}), ...fields, id: String(doc.id) }; };
const isHttpsUrl = (value) => { try { const url = new URL(String(value)); return url.protocol === "https:" && Boolean(url.hostname); } catch { return false; } };
const acceptingBeforeDeadline = (value) => !value || new Date(`${value.toISOString().slice(0, 10)}T23:59:59.999Z`) >= new Date();
const publicJobView = (job) => ({ id: String(job.id), title: job.title, department: job.department, location: job.location, employmentType: job.employmentType, applicationMethod: job.applicationMethod || (job.applicationUrl ? "EXTERNAL" : "WEBSITE"), acceptingApplications: acceptingBeforeDeadline(job.applicationDeadline), ...(job.compensation ? { compensation: job.compensation } : {}), description: job.description, requirements: Array.isArray(job.requirements) ? job.requirements : [], ...(isHttpsUrl(job.applicationUrl) ? { applicationUrl: job.applicationUrl } : {}), ...(job.applicationDeadline ? { applicationDeadline: job.applicationDeadline } : {}), ...(job.publishedAt ? { publishedAt: job.publishedAt } : {}), createdAt: job.createdAt, status: "Published" });
const applicationView = (doc) => { const { resumeData, resumeName, resumeType, resumeSize, extra, ...fields } = doc; return { ...(extra && typeof extra === "object" && !Array.isArray(extra) ? extra : {}), ...fields, ...(resumeName ? { resume: { filename: resumeName, contentType: resumeType, size: resumeSize } } : {}) }; };
function dueFromFollowUp(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const today = `${parts.find((v) => v.type === "year").value}-${parts.find((v) => v.type === "month").value}-${parts.find((v) => v.type === "day").value}`;
  const days = Math.round((Date.parse(`${value}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
  if (days < 0) return "Overdue";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return days <= 7 ? "This week" : "Later";
}
const timingSafeString = (a, b) => { const x = Buffer.from(a); const y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
async function claimRateLimit(scope, req, windowMs) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs);
  const expiresAt = new Date(now.getTime() + windowMs * 2);
  const ip = String(req.ip || req.socket?.remoteAddress || "unknown");
  const id = createHmac("sha256", process.env.SESSION_SECRET).update(`rate-limit\0${scope}\0${ip}`).digest("hex");
  const rows = await db.$queryRaw`
    INSERT INTO "RateLimitBucket" ("id", "count", "windowStartedAt", "expiresAt")
    VALUES (${id}, 1, ${now}, ${expiresAt})
    ON CONFLICT ("id") DO UPDATE SET
      "count" = CASE WHEN "RateLimitBucket"."windowStartedAt" <= ${cutoff} THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
      "windowStartedAt" = CASE WHEN "RateLimitBucket"."windowStartedAt" <= ${cutoff} THEN ${now} ELSE "RateLimitBucket"."windowStartedAt" END,
      "expiresAt" = ${expiresAt}
    RETURNING "count"
  `;
  if (Date.now() - lastRateLimitCleanup >= rateLimitCleanupIntervalMs) {
    lastRateLimitCleanup = Date.now();
    void db.rateLimitBucket.deleteMany({ where: { expiresAt: { lte: now } } }).catch(() => {});
  }
  return rows[0]?.count ?? 0;
}
function rateLimit(scope, max, windowMs, message) {
  return (req, res, next) => {
    claimRateLimit(scope, req, windowMs).then(count => {
      if (count > max) return fail(res, 429, message);
      next();
    }).catch(next);
  };
}
const googleStateHash = (value) => createHash("sha256").update(value).digest("hex");
const googleLoginError = (res, code) => {
  res.clearCookie("vorldx_google_state", cookieOptions());
  const base = String(process.env.WEB_BASE_URL || origins[0] || "http://localhost:5173").trim().replace(/\/$/, "");
  const target = new URL("/admin", base);
  target.searchParams.set("google_error", code);
  return res.redirect(303, target.toString());
};
async function establishAdminSession(adminRecord, res, method = "password", expectedEmail = "") {
  const token = randomBytes(32).toString("base64url");
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + 8 * 60 * 60_000);
  const admin = await db.$transaction(async (tx) => {
    const currentRecord = await tx.admin.findUnique({ where: { id: adminRecord.id } });
    const currentAdmin = adminSessionPrincipal(currentRecord);
    if (!currentAdmin || (expectedEmail && currentAdmin.email.trim().toLowerCase() !== expectedEmail.trim().toLowerCase())) return null;
    await tx.adminSession.create({ data: { id: randomUUID(), tokenHash: await hashToken(token), adminId: currentRecord.id, adminEmail: currentAdmin.email, adminName: currentAdmin.name, createdAt, lastActiveAt: createdAt, expiresAt } });
    await tx.admin.update({ where: { id: currentRecord.id }, data: { lastLoginAt: createdAt } });
    await tx.auditLog.create({ data: { id: randomUUID(), type: "login", details: method === "google" ? "Admin signed in with Google" : "Admin signed in", actor: currentRecord.adminId, createdAt } });
    return currentAdmin;
  });
  if (!admin) return null;
  res.cookie("vorldx_session", token, cookieOptions(8 * 60 * 60_000));
  return admin;
}

const loginLimit = rateLimit("admin-login", 10, 15 * 60_000, "Too many login attempts. Try again later.");
async function session(req, res, next) {
  try {
    const token = parseCookies(req).vorldx_session;
    if (!token) return fail(res, 401, "Authentication required.");
    const found = await db.adminSession.findFirst({ where: { tokenHash: await hashToken(token), expiresAt: { gt: new Date() } }, include: { admin: true } });
    if (!found) return fail(res, 401, "Session expired. Please sign in again.");
    const currentAdmin = adminSessionPrincipal(found.admin);
    if (!currentAdmin) {
      await db.adminSession.deleteMany({ where: { tokenHash: found.tokenHash } });
      res.clearCookie("vorldx_session", cookieOptions());
      return fail(res, 401, "This Admin account is not active.");
    }
    req.admin = currentAdmin;
    req.sessionToken = token;
    req.sessionId = found.id;
    next();
  } catch (err) { next(err); }
}
async function csrf(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (origin && !origins.includes(origin)) return fail(res, 403, "Request origin is not allowed.");
  const cookie = parseCookies(req).vorldx_csrf;
  const header = req.get("x-csrf-token");
  if (!/^[a-f0-9]{64}$/i.test(cookie) || !/^[a-f0-9]{64}$/i.test(header || "") || !timingSafeString(cookie, header)) return fail(res, 403, "CSRF validation failed.");
  next();
}
async function hashToken(token) { return createHmac("sha256", process.env.SESSION_SECRET).update(token).digest("hex"); }
async function hashPassword(password, salt = randomBytes(16).toString("hex")) { return { salt, hash: (await scrypt(password, salt, 64)).toString("hex") }; }
async function verifyPassword(password, record) { const hashed = await scrypt(password, record.salt, 64); return timingSafeString(hashed.toString("hex"), record.hash); }
function writeAudit(type, details, actor = "admin") { return db.auditLog.create({ data: { id: randomUUID(), type, details, actor } }); }
async function createNotification(tx, { eventKey, type, title, message, relatedEntityType = null, relatedEntityId = null, actorAdminId = null }) {
  const notificationPreference = type === "ADMIN_ACTIVITY" && /^(admin-invitation|admin-invitation-accepted|admin-invitation-revoked):/.test(eventKey)
    ? "adminInvitationEvents"
    : { WEBSITE_INQUIRY: "newLeadSubmission", WEBSITE_ENQUIRY: "newLeadSubmission", JOB_APPLICATION: "newJobApplication", SALES_NETWORK: "newSalesNetworkApplication", SALES_NETWORK_APPLICATION: "newSalesNetworkApplication" }[type];
  if (notificationPreference) {
    const stored = await tx.siteSettings.findUnique({ where: { key: "system" }, select: { value: true } });
    if (stored?.value?.notificationPreferences?.[notificationPreference] === false) return null;
  }
  const actor = actorAdminId ? await tx.admin.findUnique({ where: { id: actorAdminId }, select: { adminId: true, name: true, accountRole: true } }) : null;
  const candidates = await tx.admin.findMany({ where: { accountStatus: "ACTIVE" }, select: { id: true, adminId: true, accountStatus: true, accountRole: true } });
  const admins = candidates.filter((admin) => canReceiveNotification({ ...admin, type, actorAdminId }));
  if (!admins.length) return null;
  const notification = await tx.notification.upsert({ where: { eventKey }, update: {}, create: {
    id: randomUUID(), eventKey, type, title, message, relatedEntityType, relatedEntityId,
    actorAdminId, actorName: actor?.name || actor?.adminId || null, actorRole: actor?.accountRole || null,
  } });
  await tx.notificationRecipient.createMany({ data: admins.map(({ id }) => ({ id: randomUUID(), notificationId: notification.id, adminId: id })), skipDuplicates: true });
  return notification;
}
async function notificationSnapshot(adminId, { page = 1, limit = 20, category = "All", unreadOnly = false, readOnly = false, q = "", sort = "newest", from = "", to = "" } = {}) {
  const typeMap = { "Job Applications": ["JOB_APPLICATION"], "Sales Network": ["SALES_NETWORK", "SALES_NETWORK_APPLICATION"], "Admin Activities": ["ADMIN_ACTIVITY"], "Website Enquiries": ["WEBSITE_ENQUIRY", "WEBSITE_INQUIRY"], "Demo Requests": ["DEMO_REQUEST", "DEMO_ONBOARDING"], "Get Started": ["GET_STARTED"], "System Alerts": ["SYSTEM_ALERT"] };
  const selectedTypes = typeMap[category];
  const where = { recipients: { some: { adminId, ...(unreadOnly ? { isRead: false } : readOnly ? { isRead: true } : {}) } }, ...(selectedTypes ? { type: selectedTypes.length === 1 ? selectedTypes[0] : { in: selectedTypes } } : {}) };
  const term = String(q || "").trim().slice(0, 100);
  if (term) where.OR = [{ title: { contains: term, mode: "insensitive" } }, { message: { contains: term, mode: "insensitive" } }, { relatedEntityId: { contains: term, mode: "insensitive" } }];
  if ((from && !/^\d{4}-\d{2}-\d{2}$/.test(String(from))) || (to && !/^\d{4}-\d{2}-\d{2}$/.test(String(to))) || (from && to && from > to)) throw new Error("INVALID_NOTIFICATION_DATE_FILTER");
  if (from || to) where.createdAt = { ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}), ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}) };
  const normalizedPage = Math.max(1, Number(page) || 1);
  const normalizedLimit = Math.max(1, Math.min(50, Number(limit) || 20));
  const direction = sort === "oldest" ? "asc" : "desc";
  const [total, records, unread, unreadByType] = await Promise.all([
    db.notification.count({ where }),
    db.notification.findMany({ where, include: { recipients: { where: { adminId }, select: { isRead: true, readAt: true } } }, orderBy: [{ createdAt: direction }, { id: direction }], skip: (normalizedPage - 1) * normalizedLimit, take: normalizedLimit }),
    db.notificationRecipient.count({ where: { adminId, isRead: false } }),
    Promise.all([["JOB_APPLICATION"], ["SALES_NETWORK", "SALES_NETWORK_APPLICATION"], ["ADMIN_ACTIVITY"], ["WEBSITE_ENQUIRY", "WEBSITE_INQUIRY"], ["DEMO_REQUEST", "DEMO_ONBOARDING"], ["GET_STARTED"], ["SYSTEM_ALERT"]].map(types => db.notificationRecipient.count({ where: { adminId, isRead: false, notification: { type: types.length === 1 ? types[0] : { in: types } } } }))),
  ]);
  return {
    items: records.map(({ recipients, ...item }) => ({ ...item, isRead: recipients[0]?.isRead ?? false, readAt: recipients[0]?.readAt ?? null })),
    total, page: normalizedPage, limit: normalizedLimit, pages: Math.max(1, Math.ceil(total / normalizedLimit)),
    unreadCounts: { total: unread, JOB_APPLICATION: unreadByType[0], SALES_NETWORK: unreadByType[1], SALES_NETWORK_APPLICATION: unreadByType[1], ADMIN_ACTIVITY: unreadByType[2], WEBSITE_ENQUIRY: unreadByType[3], WEBSITE_INQUIRY: unreadByType[3], DEMO_REQUEST: unreadByType[4], DEMO_ONBOARDING: unreadByType[4], GET_STARTED: unreadByType[5], SYSTEM_ALERT: unreadByType[6] },
  };
}

app.get("/api/health", async (_req, res) => { try { await db.$queryRaw`SELECT 1`; res.json({ ok: true, database: true }); } catch { res.status(503).json({ ok: false, database: false }); } });
app.get("/api/auth/csrf", (_req, res) => {
  const token = randomBytes(32).toString("hex");
  res.cookie("vorldx_csrf", token, { ...cookieOptions(), httpOnly: false });
  res.json({ csrfToken: token });
});
app.post("/api/auth/login", csrf, loginLimit, async (req, res, next) => {
  try {
    const loginId = String(req.body?.email || req.body?.login || "").trim();
    const password = String(req.body?.password || "");
    if (!loginId || loginId.length > 254 || !password || password.length > 256) return fail(res, 400, "Enter your Admin ID/email and password.");
    const adminRecord = await db.admin.findFirst({ where: { OR: [{ email: loginId.toLowerCase() }, { adminId: loginId }] } });
    if (!adminRecord || !(await verifyPassword(password, adminRecord))) return fail(res, 401, "Invalid Admin ID/email or password.");
    if (!adminSessionPrincipal(adminRecord)) return fail(res, 403, "This Admin account is inactive or unauthorized. Contact the Main Admin.");
    const admin = await establishAdminSession(adminRecord, res);
    if (!admin) return fail(res, 403, "This Admin account is inactive or unauthorized. Contact the Main Admin.");
    res.json({ admin });
  } catch (err) { next(err); }
});
const passwordResetRateLimit = rateLimit("password-reset", 12, 60 * 60_000, "Too many password reset requests. Try again later.");
const passwordResetHandlers = createPasswordResetHandlers({ db, sendOtp: sendPasswordResetOtp, hashToken, hashPassword });
app.post("/api/auth/password-reset/request", passwordResetRateLimit, csrf, passwordResetHandlers.request);
app.post("/api/auth/password-reset/verify", passwordResetRateLimit, csrf, passwordResetHandlers.verify);
app.post("/api/auth/password-reset/complete", passwordResetRateLimit, csrf, passwordResetHandlers.complete);
app.get("/api/auth/google", async (_req, res, next) => {
  try {
    const config = googleOAuthConfiguration();
    if (!config) return googleLoginError(res, "configuration");
    const state = randomBytes(32).toString("base64url");
    const nonce = randomBytes(32).toString("base64url");
    const codeVerifier = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 5 * 60_000);
    await db.googleOAuthState.deleteMany({ where: { expiresAt: { lte: new Date() } } });
    await db.googleOAuthState.create({ data: { stateHash: googleStateHash(state), nonce, codeVerifier, expiresAt } });
    res.cookie("vorldx_google_state", state, { ...cookieOptions(5 * 60_000), httpOnly: true });
    return res.redirect(302, googleAuthorizationUrl({ clientId: config.clientId, redirectUri: config.redirectUri, state, nonce, codeVerifier }));
  } catch (err) { next(err); }
});
app.get("/api/auth/google/callback", async (req, res) => {
  try {
    const config = googleOAuthConfiguration();
    if (!config) return googleLoginError(res, "configuration");
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const stateCookie = parseCookies(req).vorldx_google_state || "";
    if (!/^[A-Za-z0-9_-]{40,64}$/.test(state) || !timingSafeString(state, stateCookie)) return googleLoginError(res, "state");
    const stateHash = googleStateHash(state);
    const storedState = await db.googleOAuthState.findUnique({ where: { stateHash } });
    if (!storedState || storedState.expiresAt <= new Date()) {
      if (storedState) await db.googleOAuthState.deleteMany({ where: { stateHash } });
      return googleLoginError(res, "state");
    }
    const consumed = await db.googleOAuthState.deleteMany({ where: { stateHash, expiresAt: { gt: new Date() } } });
    if (consumed.count !== 1) return googleLoginError(res, "state");
    if (typeof req.query.error === "string") return googleLoginError(res, req.query.error === "access_denied" ? "cancelled" : "failed");
    const code = typeof req.query.code === "string" ? req.query.code : "";
    if (!code || code.length > 4096) return googleLoginError(res, "failed");
    const idToken = await exchangeGoogleAuthorizationCode({ code, codeVerifier: storedState.codeVerifier, clientId: config.clientId, clientSecret: config.clientSecret, redirectUri: config.redirectUri });
    const identity = await verifyGoogleIdToken(idToken, { clientId: config.clientId, nonce: storedState.nonce });
    const adminRecord = await db.admin.findFirst({ where: { email: { equals: identity.email, mode: "insensitive" } } });
    if (!isAuthorizedGoogleAdmin(identity, adminRecord)) {
      return googleLoginError(res, !adminRecord || adminRecord.accountStatus === "ACTIVE" ? "unauthorized" : "inactive");
    }
    const admin = await establishAdminSession(adminRecord, res, "google", identity.email);
    if (!admin) return googleLoginError(res, "unauthorized");
    res.clearCookie("vorldx_google_state", cookieOptions());
    const webBase = String(process.env.WEB_BASE_URL || origins[0] || "http://localhost:5173").trim().replace(/\/$/, "");
    const destination = "/admin/dashboard";
    return res.redirect(303, new URL(destination, webBase).toString());
  } catch (err) {
    if (err instanceof GoogleOAuthError && err.code === "UNVERIFIED_EMAIL") return googleLoginError(res, "unverified");
    console.error("Google Admin sign-in failed.");
    return googleLoginError(res, "failed");
  }
});
app.get("/api/auth/session", session, (req, res) => res.json({ admin: req.admin }));
app.post("/api/auth/logout", session, csrf, async (req, res, next) => {
  try {
    const loggedOutAt = new Date();
    await db.$transaction([db.admin.update({ where: { id: req.admin.id }, data: { lastActiveAt: loggedOutAt } }), db.adminSession.deleteMany({ where: { tokenHash: await hashToken(req.sessionToken) } }), db.auditLog.create({ data: { id: randomUUID(), type: "logout", details: "Admin signed out", actor: req.admin.adminId, createdAt: loggedOutAt } })]);
    res.clearCookie("vorldx_session", cookieOptions());
    res.json({ ok: true });
  } catch (err) { next(err); }
});
app.patch("/api/auth/password", session, csrf, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!passwordPolicyValid(newPassword)) return fail(res, 400, "Use at least 14 characters with uppercase, lowercase, a number, and a symbol.");
    const admin = await db.admin.findUnique({ where: { email: req.admin.email } });
    if (!admin || !(await verifyPassword(String(currentPassword || ""), admin))) return fail(res, 401, "Current password is incorrect.");
    const credentials = await hashPassword(newPassword);
    await db.$transaction([db.admin.update({ where: { id: admin.id }, data: { ...credentials, mustChangePassword: false, updatedAt: new Date() } }), db.adminSession.deleteMany({ where: { adminId: admin.id } }), db.auditLog.create({ data: { id: randomUUID(), type: "password.changed", details: "Admin password changed", actor: admin.adminId } })]);
    res.clearCookie("vorldx_session", cookieOptions());
    res.json({ ok: true });
  } catch (err) { next(err); }
});

const router = express.Router();
router.use(session);
router.use(csrf);
const presenceTimeoutSeconds = Math.max(60, Math.min(3600, Number.parseInt(process.env.ADMIN_PRESENCE_TIMEOUT_SECONDS || "120", 10) || 120));
router.post("/presence/heartbeat", async (req, res, next) => {
  try {
    const now = new Date();
    const updated = await db.adminSession.updateMany({ where: { id: req.sessionId, adminId: req.admin.id, expiresAt: { gt: now } }, data: { lastActiveAt: now } });
    if (!updated.count) return fail(res, 401, "Session expired. Please sign in again.");
    await db.admin.updateMany({ where: { id: req.admin.id, accountStatus: "ACTIVE" }, data: { lastActiveAt: now } });
    res.json({ ok: true, checkedAt: now.toISOString() });
  } catch (err) { next(err); }
});
const requireMainAdmin = (req, res) => hasAdminPermission(req.admin?.accountRole, "systemSettings") ? true : (fail(res, 403, "Main Admin access is required for System Settings."), false);
const systemSettingsGroups = {
  general: { companyName: 160, websiteName: 160, websiteUrl: 500, supportEmail: 254, contactNumber: 40, companyAddress: 500, defaultTimezone: 80, defaultLanguage: 16 },
  branding: { faviconUrl: 500, primaryColor: 7, secondaryColor: 7, accentColor: 7 },
  seo: { defaultMetaTitle: 200, defaultMetaDescription: 500, defaultCanonicalUrl: 500, defaultOpenGraphImage: 500 },
};
function validateSystemSettings(input, current) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { error: "Settings must be provided as an object." };
  const next = structuredClone(current || {});
  for (const [group, fields] of Object.entries(systemSettingsGroups)) {
    if (input[group] === undefined) continue;
    if (!input[group] || typeof input[group] !== "object" || Array.isArray(input[group])) return { error: `Invalid ${group} settings.` };
    next[group] = { ...(next[group] || {}) };
    for (const [key, max] of Object.entries(fields)) {
      if (input[group][key] === undefined) continue;
      const value = input[group][key];
      if (typeof value !== "string" || value.length > max || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value)) return { error: `Invalid ${key}.` };
      const trimmed = value.trim();
      if (["websiteUrl", "faviconUrl", "defaultCanonicalUrl", "defaultOpenGraphImage"].includes(key) && trimmed) {
        try { const parsed = new URL(trimmed); if (parsed.protocol !== "https:" || !parsed.hostname) return { error: `${key} must use a valid HTTPS URL.` }; } catch { return { error: `${key} must be a valid HTTPS URL.` }; }
      }
      if (key === "supportEmail" && trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return { error: "Support email is invalid." };
      if (["primaryColor", "secondaryColor", "accentColor"].includes(key) && trimmed && !/^#[0-9a-fA-F]{6}$/.test(trimmed)) return { error: `${key} must be a six-digit hex color.` };
      if (key === "defaultTimezone" && trimmed) { try { new Intl.DateTimeFormat("en", { timeZone: trimmed }); } catch { return { error: "Choose a valid timezone." }; } }
      next[group][key] = trimmed;
    }
  }
  if (input.seo !== undefined && input.seo.indexingAllowed !== undefined) {
    if (typeof input.seo.indexingAllowed !== "boolean") return { error: "Search indexing preference must be true or false." };
    next.seo = { ...(next.seo || {}), indexingAllowed: input.seo.indexingAllowed };
  }
  if (input.notificationPreferences !== undefined) {
    const allowed = ["newLeadSubmission", "newJobApplication", "newSalesNetworkApplication", "adminInvitationEvents"];
    if (!input.notificationPreferences || typeof input.notificationPreferences !== "object" || Array.isArray(input.notificationPreferences) || Object.keys(input.notificationPreferences).some(key => !allowed.includes(key)) || Object.values(input.notificationPreferences).some(value => typeof value !== "boolean")) return { error: "Notification preferences are invalid." };
    next.notificationPreferences = { ...(next.notificationPreferences || {}), ...input.notificationPreferences };
  }
  return { settings: next };
}

router.get("/notifications", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const category = String(req.query.category || "All");
    const unreadOnly = req.query.unread === "true";
    const readOnly = req.query.read === "true";
    const q = String(req.query.q || "");
    const sort = req.query.sort === "oldest" ? "oldest" : "newest";
    const from = String(req.query.from || "");
    const to = String(req.query.to || "");
    if ((from && !/^\d{4}-\d{2}-\d{2}$/.test(from)) || (to && !/^\d{4}-\d{2}-\d{2}$/.test(to)) || (from && to && from > to)) return fail(res, 400, "Choose a valid notification date range.");
    res.json(await notificationSnapshot(req.admin.id, { page, limit, category, unreadOnly, readOnly, q, sort, from, to }));
  } catch (err) { next(err); }
});
router.get("/notifications/unread-count", async (req, res, next) => {
  try { const snapshot = await notificationSnapshot(req.admin.id, { limit: 1 }); res.json({ unreadCounts: snapshot.unreadCounts }); }
  catch (err) { next(err); }
});
router.patch("/notifications/read-all", async (req, res, next) => {
  try {
    const result = await db.notificationRecipient.updateMany({ where: { adminId: req.admin.id, isRead: false }, data: { isRead: true, readAt: new Date() } });
    res.json({ ok: true, updated: result.count });
  } catch (err) { next(err); }
});
router.patch("/notifications/:id/read", async (req, res, next) => {
  try {
    const record = await db.notificationRecipient.findFirst({ where: { notificationId: req.params.id, adminId: req.admin.id } });
    if (!record) return fail(res, 404, "Notification not found.");
    if (!record.isRead) await db.notificationRecipient.update({ where: { id: record.id }, data: { isRead: true, readAt: new Date() } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});
router.get("/notifications/events", async (req, res) => {
  res.status(200).set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" });
  res.flushHeaders?.();
  let closed = false;
  let lastSignature = "";
  const publish = async () => {
    if (closed) return;
    try {
      const snapshot = await notificationSnapshot(req.admin.id, { limit: 20 });
      const signature = JSON.stringify(snapshot);
      if (signature !== lastSignature) {
        res.write(`event: snapshot\ndata: ${signature}\n\n`);
        lastSignature = signature;
      } else res.write(": heartbeat\n\n");
    } catch { res.write(": retry\n\n"); }
  };
  await publish();
  const timer = setInterval(() => { void publish(); }, 4000);
  res.on("close", () => { closed = true; clearInterval(timer); });
});
const adminProfileView = (admin) => ({
  id: admin.id, adminId: admin.adminId, name: admin.name, email: admin.email, phone: admin.phone, roleTitle: admin.roleTitle,
  accountRole: admin.accountRole, accountStatus: admin.accountStatus, createdAt: admin.createdAt, lastLoginAt: admin.lastLoginAt,
  profileImageData: admin.profileImageData && admin.profileImageType ? `data:${admin.profileImageType};base64,${Buffer.from(admin.profileImageData).toString("base64")}` : null,
});
const adminProfileImageMaxBytes = 2 * 1024 * 1024;
function parseAdminProfileImage(value) {
  if (value === null) return { data: null, type: null };
  if (typeof value !== "string") return { error: "Choose a PNG, JPEG, or WebP image." };
  const match = /^data:(image\/(?:png|jpeg|jpg|pjpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/i.exec(value.trim());
  if (!match) return { error: "Choose a valid PNG, JPEG, or WebP image." };
  const type = match[1].toLowerCase().replace("image/jpg", "image/jpeg").replace("image/pjpeg", "image/jpeg");
  const data = Buffer.from(match[2], "base64");
  if (!data.length || data.toString("base64") !== match[2]) return { error: "The selected image could not be read. Please choose it again." };
  if (data.length > adminProfileImageMaxBytes) return { error: "Profile images must be 2 MB or smaller." };
  const validSignature = type === "image/png" ? data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : type === "image/jpeg" ? data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff
      : data.length >= 12 && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP";
  return validSignature ? { data, type } : { error: "The file contents do not match a valid PNG, JPEG, or WebP image." };
}
router.get("/profile", async (req, res, next) => {
  try {
    const admin = await db.admin.findUnique({ where: { id: req.admin.id }, select: { id: true, adminId: true, name: true, email: true, phone: true, roleTitle: true, accountRole: true, accountStatus: true, createdAt: true, lastLoginAt: true, profileImageData: true, profileImageType: true } });
    if (!admin) return fail(res, 404, "Admin profile not found.");
    res.json({ profile: adminProfileView(admin) });
  } catch (err) { next(err); }
});
router.patch("/profile", async (req, res, next) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
    const hasProfileImage = Object.hasOwn(req.body || {}, "profileImageData");
    const parsedImage = hasProfileImage ? parseAdminProfileImage(req.body.profileImageData) : undefined;
    if (hasProfileImage && parsedImage?.error) return fail(res, 400, parsedImage.error);
    const digits = phone.replace(/\D/g, "");
    if (!validString(name, 160)) return fail(res, 400, "Enter a name with at most 160 characters.");
    if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 10 || digits.length > 15)) return fail(res, 400, "Enter a valid mobile number.");
    const profile = await db.$transaction(async tx => {
      const saved = await tx.admin.update({ where: { id: req.admin.id }, data: { name, phone, ...(hasProfileImage ? { profileImageData: parsedImage.data, profileImageType: parsedImage.type } : {}) } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "admin.profile.updated", details: `Profile updated for ${saved.adminId}`, actor: saved.adminId } });
      return saved;
    });
    res.json({ profile: adminProfileView(profile) });
  } catch (err) { next(err); }
});
router.post("/profile/change-password", async (req, res, next) => {
  try {
    const validated = validatePasswordChangeInput(req.body);
    if (validated.error) return fail(res, 400, validated.error);
    const { currentPassword, newPassword } = validated.value;
    const admin = await db.admin.findUnique({ where: { id: req.admin.id } });
    if (!admin || !(await verifyPassword(String(currentPassword || ""), admin))) return fail(res, 401, "Current password is incorrect.");
    const credentials = await hashPassword(newPassword);
    const token = randomBytes(32).toString("base64url");
    const tokenHash = await hashToken(token);
    const rotatedAt = new Date();
    await db.$transaction(async tx => {
      await tx.admin.update({ where: { id: admin.id }, data: { ...credentials, mustChangePassword: false, updatedAt: new Date() } });
      const rotated = await tx.adminSession.updateMany({ where: { id: req.sessionId, adminId: admin.id, expiresAt: { gt: rotatedAt } }, data: { tokenHash, createdAt: rotatedAt, lastActiveAt: rotatedAt, expiresAt: new Date(rotatedAt.getTime() + 8 * 60 * 60_000) } });
      if (rotated.count !== 1) throw new Error("The current session could not be rotated.");
      await tx.adminSession.deleteMany({ where: { adminId: admin.id, id: { not: req.sessionId } } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "password.changed", details: "Admin password changed", actor: admin.adminId } });
    });
    res.cookie("vorldx_session", token, cookieOptions(8 * 60 * 60_000));
    res.json({ ok: true });
  } catch (err) { next(err); }
});

function mainAdminOnly(req, res, next) {
  if (!hasAdminPermission(req.admin?.accountRole, "adminManagement")) return fail(res, 403, "Main Admin access is required for Admin Management.");
  next();
}
const adminPublicView = (admin) => ({ id: admin.id, adminId: admin.adminId, name: admin.name, email: admin.email, phone: admin.phone, roleTitle: admin.roleTitle, accountRole: admin.accountRole, accountStatus: admin.accountStatus, invitationDate: admin.invitationDate || (admin.accountRole === "INVITED_ADMIN" ? admin.createdAt : null), lastLoginAt: admin.lastLoginAt, lastActiveAt: admin.lastActiveAt || admin.lastLoginAt, activeSessionCount: admin.activeSessionCount || 0, isOnline: Boolean(admin.isOnline), createdAt: admin.createdAt, updatedAt: admin.updatedAt });
async function deliverAdminCredentials(admin, password, actor, eventPrefix = "admin.credentials") {
  let delivered = false;
  let configurationError = false;
  try {
    await sendAdminCredentials({ email: admin.email, name: admin.name, password });
    delivered = true;
  } catch (error) {
    configurationError = error?.message === "SMTP_UNCONFIGURED";
    console.warn("Admin credentials email delivery failed. No password was logged.");
  }
  try {
    await db.auditLog.create({ data: { id: randomUUID(), type: `${eventPrefix}.${delivered ? "sent" : "delivery_failed"}`, details: `Admin credentials email ${delivered ? "sent to" : "could not be delivered to"} ${admin.adminId}`, actor: actor.adminId } });
  } catch {
    console.warn("Admin credentials delivery audit could not be recorded.");
  }
  return { delivered, configurationError, deliveryError: delivered ? "" : configurationError ? "SMTP is not configured. Check the mail settings, then regenerate and send temporary credentials." : "Credentials email could not be delivered. Retry by generating and sending a new temporary password." };
}
router.get("/admin-management", mainAdminOnly, async (req, res, next) => {
  try {
    const now = new Date();
    const presenceCutoff = new Date(now.getTime() - presenceTimeoutSeconds * 1000);
    await db.adminInvitation.updateMany({ where: { status: "PENDING", expiresAt: { lte: now } }, data: { status: "EXPIRED" } });
    const page = Math.max(1, Math.min(100000, Number.parseInt(String(req.query.page || "1"), 10) || 1));
    const limit = Math.max(1, Math.min(50, Number.parseInt(String(req.query.limit || "10"), 10) || 10));
    const q = String(req.query.q || "").trim().slice(0, 120);
    const status = String(req.query.status || "All");
    const where = { ...(q ? { OR: [{ id: q }, { name: { contains: q, mode: "insensitive" } }, { adminId: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {}), ...(status !== "All" && ["PENDING_INVITATION", "ACTIVE", "DEACTIVATED", "REVOKED"].includes(status) ? { accountStatus: status } : {}) };
    const [items, total, totalAdminAccounts, activeAdmins, pendingInvitations, deactivatedAdmins, onlineRows, activeSessionGroups] = await Promise.all([
      db.admin.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit, include: { invitations: { orderBy: { createdAt: "desc" }, take: 1, select: { status: true, createdAt: true, expiresAt: true, acceptedAt: true } } } }),
      db.admin.count({ where }),
      db.admin.count(),
      db.admin.count({ where: { accountStatus: "ACTIVE" } }),
      db.adminInvitation.count({ where: { status: "PENDING", expiresAt: { gt: now }, admin: { accountRole: "INVITED_ADMIN" } } }),
      db.admin.count({ where: { accountRole: "INVITED_ADMIN", accountStatus: "DEACTIVATED" } }),
      db.adminSession.findMany({ where: { expiresAt: { gt: now }, lastActiveAt: { gte: presenceCutoff }, admin: { accountStatus: "ACTIVE" } }, distinct: ["adminId"], select: { adminId: true } }),
      db.adminSession.groupBy({ by: ["adminId"], where: { expiresAt: { gt: now }, adminId: { not: null } }, _count: { _all: true } }),
    ]);
    const onlineIds = new Set(onlineRows.map(row => row.adminId).filter(Boolean));
    const sessionCounts = new Map(activeSessionGroups.map(row => [row.adminId, row._count._all]));
    const onlineAdmins = onlineIds.size;
    const inactiveAdmins = await db.admin.count({ where: { accountStatus: { not: "ACTIVE" } } });
    res.json({ items: items.map((item) => ({ ...adminPublicView({ ...item, isOnline: item.accountStatus === "ACTIVE" && onlineIds.has(item.id), activeSessionCount: sessionCounts.get(item.id) || 0 }), invitation: item.invitations[0] || null })), total, pages: Math.max(1, Math.ceil(total / limit)), page, stats: { totalAdminAccounts, onlineAdmins, offlineAdmins: Math.max(0, totalAdminAccounts - onlineAdmins), activeAdmins, inactiveAdmins, pendingInvitations, deactivatedAdmins, presenceTimeoutSeconds } });
  } catch (err) { next(err); }
});
router.post("/admin-management", mainAdminOnly, async (req, res, next) => {
  try {
    const validated = validateAdminCredentialsInput(req.body);
    if (validated.error) return fail(res, 400, validated.error);
    const { name, email, password } = validated.value;
    if (await db.admin.findUnique({ where: { email }, select: { id: true } })) return fail(res, 409, "That email address is already assigned to an Admin account.");

    const adminId = await generateAdminId();
    const credentials = await hashPassword(password);
    const admin = await db.$transaction(async tx => {
      const created = await tx.admin.create({ data: invitedAdminAccountData({ id: randomUUID(), adminId, email, name, credentials }) });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "admin.created", details: `Active Invited Admin account created: ${adminId}`, actor: req.admin.adminId } });
      return created;
    });
    const delivery = await deliverAdminCredentials(admin, password, req.admin);
    res.status(201).json({ item: adminPublicView(admin), created: true, delivered: delivery.delivered, deliveryError: delivery.deliveryError });
  } catch (err) { if (err?.code === "P2002") return fail(res, 409, "That email address is already assigned to an Admin account."); next(err); }
});
router.patch("/admin-management/:id", mainAdminOnly, async (req, res, next) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
    const digits = phone.replace(/\D/g, "");
    if (!validString(name, 160) || !/^\+?[\d\s().-]+$/.test(phone) || digits.length < 10 || digits.length > 15) return fail(res, 400, "Enter a valid Admin name and mobile number.");
    const current = await db.admin.findFirst({ where: { id: req.params.id, accountRole: "INVITED_ADMIN", accountStatus: { not: "REVOKED" } } });
    if (!current) return fail(res, 404, "Invited Admin account not found.");
    const item = await db.$transaction(async (tx) => {
      const saved = await tx.admin.update({ where: { id: current.id }, data: { name, phone, updatedAt: new Date() } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "admin.updated", details: `Admin account updated: ${current.adminId}`, actor: req.admin.adminId } });
      return saved;
    });
    res.json({ item: adminPublicView(item) });
  } catch (err) { next(err); }
});
router.delete("/admin-management/:id", mainAdminOnly, async (req, res, next) => {
  try {
    const admin = await db.admin.findFirst({ where: { id: req.params.id, accountRole: "INVITED_ADMIN" } });
    if (!admin) return fail(res, 404, "Invited Admin account not found.");
    await db.$transaction(async (tx) => {
      await tx.adminSession.deleteMany({ where: { adminId: admin.id } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "admin.deleted", details: `Admin account deleted: ${admin.adminId}`, actor: req.admin.adminId } });
      await tx.admin.delete({ where: { id: admin.id } });
    });
    res.json({ ok: true });
  } catch (err) { next(err); }
});
router.get("/admin-management/:id", mainAdminOnly, async (req, res, next) => {
  try {
    const item = await db.admin.findUnique({ where: { id: req.params.id }, include: { invitations: { orderBy: { createdAt: "desc" }, take: 1, select: { status: true, createdAt: true, expiresAt: true, acceptedAt: true } } } });
    if (!item) return fail(res, 404, "Admin account not found.");
    res.json({ item: { ...adminPublicView(item), invitation: item.invitations[0] || null } });
  } catch (err) { next(err); }
});
router.post("/admin-management/:id/credentials/regenerate", mainAdminOnly, async (req, res, next) => {
  try {
    const admin = await db.admin.findFirst({ where: { id: req.params.id, accountRole: "INVITED_ADMIN", accountStatus: "ACTIVE" } });
    if (!admin) return fail(res, 404, "An active Invited Admin account was not found.");
    const password = generateTemporaryPassword();
    const credentials = await hashPassword(password);
    const reset = await db.$transaction(async tx => {
      const changed = await tx.admin.updateMany({ where: { id: admin.id, accountRole: "INVITED_ADMIN", accountStatus: "ACTIVE" }, data: { ...credentials, mustChangePassword: false, updatedAt: new Date() } });
      if (!changed.count) return false;
      await tx.adminSession.deleteMany({ where: { adminId: admin.id } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "admin.temporary_credentials.regenerated", details: `Temporary credentials regenerated for ${admin.adminId}`, actor: req.admin.adminId } });
      return true;
    });
    if (!reset) return fail(res, 409, "The Admin account changed before credentials could be regenerated. Refresh and try again.");
    const delivery = await deliverAdminCredentials(admin, password, req.admin, "admin.credentials.regeneration");
    res.json({ ok: delivery.delivered, delivered: delivery.delivered, deliveryError: delivery.deliveryError });
  } catch (err) { next(err); }
});
router.patch("/admin-management/:id/status", mainAdminOnly, async (req, res, next) => {
  try {
    const id = req.params.id;
    const targetStatus = req.body?.status;
    if (!["ACTIVE", "DEACTIVATED"].includes(targetStatus)) return fail(res, 400, "Choose a valid Admin account status.");
    const admin = await db.admin.findFirst({ where: { id, accountRole: "INVITED_ADMIN", accountStatus: { not: "PENDING_INVITATION" } } });
    if (!admin || admin.accountStatus === "REVOKED") return fail(res, 404, "Admin account not found.");
    if (admin.accountStatus === targetStatus) return res.json({ item: adminPublicView(admin) });
    await db.$transaction(async (tx) => {
      const changedAt = new Date();
      const item = await tx.admin.update({ where: { id: admin.id }, data: { accountStatus: targetStatus, ...(targetStatus === "DEACTIVATED" ? { lastActiveAt: changedAt } : {}) } });
      if (targetStatus === "DEACTIVATED") await tx.adminSession.deleteMany({ where: { adminId: admin.id } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: targetStatus === "DEACTIVATED" ? "admin.deactivated" : "admin.reactivated", details: `${targetStatus === "DEACTIVATED" ? "Deactivated" : "Reactivated"} ${admin.adminId}`, actor: req.admin.adminId } });
      await createNotification(tx, { eventKey: `admin-status:${admin.id}:${targetStatus}:${changedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: targetStatus === "DEACTIVATED" ? "Admin deactivated" : "Admin reactivated", message: `${admin.name || admin.adminId} was ${targetStatus.toLowerCase()}.`, relatedEntityType: "admin", relatedEntityId: admin.id, actorAdminId: req.admin.id });
      return item;
    });
    res.json({ item: adminPublicView(await db.admin.findUnique({ where: { id: admin.id } })) });
  } catch (err) { next(err); }
});

const salesApplicationStatuses = ["NEW", "UNDER_REVIEW", "APPROVED", "REJECTED"];
const salesWorkTypes = ["Full-time", "Part-time", "Freelance"];
const salesExperienceTypes = ["Fresher", "Experienced"];
const salesProductCategories = ["SaaS & Software", "Hardware & IoT", "EdTech", "FinTech", "HealthTech", "B2B & B2C Solutions", "Other"];
const salesApplicationView = (item) => ({
  id: item.id, reference: item.reference, fullName: item.fullName, email: item.email, phone: item.phone, city: item.city, state: item.state,
  currentOccupation: item.currentOccupation, experienceType: item.experienceType, totalSalesExperience: item.totalSalesExperience,
  currentCompany: item.currentCompany, highestEducation: item.highestEducation, previousExperience: item.previousExperience,
  preferredWorkType: item.preferredWorkType, productCategories: Array.isArray(item.productCategories) ? item.productCategories : [],
  salesSkills: item.salesSkills, communicationSkills: item.communicationSkills, linkedinUrl: item.linkedinUrl,
  portfolioUrl: item.portfolioUrl, additionalInformation: item.additionalInformation, status: item.status,
  internalNotes: item.internalNotes, submittedAt: item.submittedAt, updatedAt: item.updatedAt,
  ...(item.statusHistory ? { statusHistory: item.statusHistory } : {}),
});
function salesApplicationFilters(query) {
  const where = {};
  const term = String(query.q || "").trim().slice(0, 100);
  if (term) where.OR = ["reference", "fullName", "email", "phone"].map((field) => ({ [field]: { contains: term, mode: "insensitive" } }));
  if (query.status && query.status !== "All") where.status = String(query.status);
  if (query.city) where.city = { contains: String(query.city).slice(0, 100), mode: "insensitive" };
  if (query.state) where.state = { contains: String(query.state).slice(0, 100), mode: "insensitive" };
  if (query.experienceType) where.experienceType = String(query.experienceType);
  if (query.preferredWorkType) where.preferredWorkType = String(query.preferredWorkType);
  const from = query.from ? new Date(`${String(query.from)}T00:00:00.000Z`) : null;
  const to = query.to ? new Date(`${String(query.to)}T23:59:59.999Z`) : null;
  if ((from && Number.isNaN(from.valueOf())) || (to && Number.isNaN(to.valueOf()))) return { error: "Invalid date range." };
  if (from || to) where.submittedAt = { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) };
  return { where };
}
router.get("/sales-network-applications/export.csv", async (req, res, next) => {
  try {
    const { where, error } = salesApplicationFilters(req.query);
    if (error) return fail(res, 400, error);
    if (where.status && !salesApplicationStatuses.includes(where.status)) return fail(res, 400, "Invalid application status filter.");
    if (where.experienceType && !salesExperienceTypes.includes(where.experienceType)) return fail(res, 400, "Invalid experience filter.");
    if (where.preferredWorkType && !salesWorkTypes.includes(where.preferredWorkType)) return fail(res, 400, "Invalid work type filter.");
    const rows = await db.salesNetworkApplication.findMany({ where, orderBy: { submittedAt: String(req.query.sort) === "oldest" ? "asc" : "desc" } });
    const columns = [
      ["reference", "Reference ID"], ["fullName", "Candidate name"], ["email", "Email"], ["phone", "Phone"],
      ["city", "City"], ["state", "State"], ["currentOccupation", "Current occupation"],
      ["experienceType", "Experience type"], ["totalSalesExperience", "Sales experience"], ["currentCompany", "Current company"],
      ["highestEducation", "Highest education"], ["previousExperience", "Previous experience"],
      ["preferredWorkType", "Preferred work type"], ["productCategories", "Product categories"],
      ["salesSkills", "Sales skills"], ["communicationSkills", "Communication skills"],
      ["linkedinUrl", "LinkedIn profile"], ["portfolioUrl", "Portfolio"], ["additionalInformation", "Additional information"],
      ["status", "Application status"], ["submittedAt", "Applied at"], ["updatedAt", "Last updated"],
    ];
    const csvCell = (value) => {
      let safe = value instanceof Date ? value.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : Array.isArray(value) ? value.join("; ") : value == null ? "" : String(value);
      if (/^[=+\-@\t\r]/.test(safe)) safe = `'${safe}`;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const readableCell = (key, value) => key === "status" ? ({ NEW: "New", UNDER_REVIEW: "Under review", APPROVED: "Approved", REJECTED: "Rejected" }[value] || value) : value;
    const csv = [columns.map(([, header]) => csvCell(header)).join(","), ...rows.map((row) => columns.map(([key]) => csvCell(readableCell(key, row[key]))).join(","))].join("\r\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="sales-network-applications-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(`\uFEFF${csv}`);
  } catch (err) { next(err); }
});
router.get("/sales-network-applications", async (req, res, next) => {
  try {
    const { where, error } = salesApplicationFilters(req.query);
    if (error) return fail(res, 400, error);
    if (where.status && !salesApplicationStatuses.includes(where.status)) return fail(res, 400, "Invalid application status filter.");
    if (where.experienceType && !salesExperienceTypes.includes(where.experienceType)) return fail(res, 400, "Invalid experience filter.");
    if (where.preferredWorkType && !salesWorkTypes.includes(where.preferredWorkType)) return fail(res, 400, "Invalid work type filter.");
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const order = String(req.query.sort) === "oldest" ? "asc" : "desc";
    const [total, items, counts, cities, states] = await Promise.all([
      db.salesNetworkApplication.count({ where }),
      db.salesNetworkApplication.findMany({ where, orderBy: [{ submittedAt: order }, { id: order }], skip: (page - 1) * limit, take: limit }),
      Promise.all(salesApplicationStatuses.map((status) => db.salesNetworkApplication.count({ where: { status } }))),
      db.salesNetworkApplication.groupBy({ by: ["city"], orderBy: { city: "asc" } }),
      db.salesNetworkApplication.groupBy({ by: ["state"], orderBy: { state: "asc" } }),
    ]);
    res.json({ items: items.map(salesApplicationView), total, page, limit, pages: Math.max(1, Math.ceil(total / limit)), stats: Object.fromEntries(salesApplicationStatuses.map((status, index) => [status, counts[index]])), cityOptions: cities.map(({ city }) => city), stateOptions: states.map(({ state }) => state) });
  } catch (err) { next(err); }
});
router.get("/sales-network-applications/:id", async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return fail(res, 400, "Invalid application id.");
    const item = await db.salesNetworkApplication.findUnique({ where: { id }, include: { statusHistory: { orderBy: { createdAt: "asc" } } } });
    if (!item) return fail(res, 404, "Sales Network application not found.");
    res.json({ item: salesApplicationView(item) });
  } catch (err) { next(err); }
});
router.patch("/sales-network-applications/:id", async (req, res, next) => {
  try {
    const id = toId(req.params.id);
    if (!id) return fail(res, 400, "Invalid application id.");
    const { status, internalNotes } = req.body || {};
    if (status === undefined && internalNotes === undefined) return fail(res, 400, "Provide a status or internal note to update.");
    if (status !== undefined && !salesApplicationStatuses.includes(status)) return fail(res, 400, "Invalid application status.");
    if (internalNotes !== undefined && (typeof internalNotes !== "string" || internalNotes.length > 10000)) return fail(res, 400, "Internal notes must be 10000 characters or fewer.");
    const current = await db.salesNetworkApplication.findUnique({ where: { id } });
    if (!current) return fail(res, 404, "Sales Network application not found.");
    const nextStatus = status ?? current.status;
    const item = await db.$transaction(async (tx) => {
      const saved = await tx.salesNetworkApplication.update({ where: { id }, data: { ...(status ? { status } : {}), ...(internalNotes !== undefined ? { internalNotes: internalNotes.trim() } : {}), updatedAt: new Date() } });
      if (status && status !== current.status) await tx.salesNetworkApplicationHistory.create({ data: { id: randomUUID(), applicationId: id, previousStatus: current.status, newStatus: nextStatus, changedBy: req.admin.email } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: status && status !== current.status ? "sales-network.status" : "sales-network.notes", details: `${current.reference}: ${status && status !== current.status ? `${current.status} -> ${status}` : "internal notes updated"}`, actor: req.admin.email } });
      if (status && status !== current.status) await createNotification(tx, { eventKey: `sales-application-status:${id}:${saved.updatedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: "Sales Network application updated", message: `${current.reference} status changed from ${current.status} to ${status}.`, relatedEntityType: "sales_network_application", relatedEntityId: id, actorAdminId: req.admin.id });
      return saved;
    });
    res.json({ item: salesApplicationView(item) });
  } catch (err) { next(err); }
});

const leadFields = ["name", "company", "source", "campaign", "value", "stage", "owner", "nextAction", "due", "followUpAt", "score", "ageDays"];
function leadData(body = {}) {
  const extra = Object.fromEntries(Object.entries(body).filter(([key]) => !leadFields.includes(key) && !["id", "_id", "createdAt", "updatedAt", "extra"].includes(key)));
  return { ...Object.fromEntries(leadFields.filter((key) => key in body).map((key) => [key, body[key]])), ...(Object.keys(extra).length ? { extra } : {}) };
}

router.get("/leads", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const where = {};
    if (req.query.stage && req.query.stage !== "All Stages") where.stage = String(req.query.stage);
    if (req.query.owner && req.query.owner !== "All Owners") where.owner = String(req.query.owner);
    if (req.query.q) { const term = String(req.query.q).slice(0, 100); where.OR = [{ id: { contains: term, mode: "insensitive" } }, { name: { contains: term, mode: "insensitive" } }, { company: { contains: term, mode: "insensitive" } }, { owner: { contains: term, mode: "insensitive" } }, { legacyCode: { contains: term, mode: "insensitive" } }]; }
    const [total, docs] = await Promise.all([db.lead.count({ where }), db.lead.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * limit, take: limit })]);
    res.json({ items: docs.map(idView), total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});
router.post("/leads", async (req, res, next) => {
  try {
    const lead = req.body;
    if (!validString(lead?.name, 160) || !validString(lead?.company, 200) || !validString(lead?.stage, 50)) return fail(res, 400, "Name, company and stage are required.");
    const now = new Date();
    const doc = { id: randomUUID(), ...leadData(lead), due: dueFromFollowUp(lead.followUpAt) || lead.due || "None", value: Number(lead.value) || 0, createdAt: now, updatedAt: now };
    const saved = await db.$transaction(async (tx) => { const lead = await tx.lead.create({ data: doc }); await tx.auditLog.create({ data: { id: randomUUID(), type: "lead.created", details: `${lead.company} added`, actor: req.admin.adminId } }); return lead; });
    res.status(201).json({ item: idView(saved) });
  } catch (err) { next(err); }
});
router.put("/leads/:id", async (req, res, next) => {
  try {
    const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid lead id.");
    const current = await db.lead.findUnique({ where: { id } }); if (!current) return fail(res, 404, "Lead not found.");
    const updates = leadData(req.body); updates.updatedAt = new Date();
    if (Object.hasOwn(updates, "followUpAt")) updates.due = dueFromFollowUp(updates.followUpAt) || updates.due;
    if (updates.value !== undefined) updates.value = Number(updates.value) || 0;
    if (updates.extra) updates.extra = { ...(current.extra || {}), ...updates.extra };
    const result = await db.$transaction(async (tx) => { const lead = await tx.lead.update({ where: { id }, data: updates }); await tx.auditLog.create({ data: { id: randomUUID(), type: "lead.updated", details: `${lead.company} updated` } }); return lead; });
    res.json({ item: idView(result) });
  } catch (err) { next(err); }
});
router.delete("/leads/:id", async (req, res, next) => {
  try { const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid lead id."); const exists = await db.lead.findUnique({ where: { id }, select: { id: true } }); if (!exists) return fail(res, 404, "Lead not found."); await db.$transaction([db.lead.delete({ where: { id } }), db.auditLog.create({ data: { id: randomUUID(), type: "lead.deleted", details: `Lead ${req.params.id} deleted` } })]); res.json({ ok: true }); }
  catch (err) { next(err); }
});
router.post("/leads/import", async (req, res, next) => {
  try {
    if (!Array.isArray(req.body?.items) || req.body.items.length > 1000) return fail(res, 400, "Provide up to 1000 existing lead records.");
    let imported = 0, skipped = 0;
    for (const value of req.body.items) {
      if (!validString(value?.name, 160) || !validString(value?.company, 200) || !validString(value?.id, 200)) { skipped += 1; continue; }
      const source = leadData(value);
      source.due = dueFromFollowUp(source.followUpAt) || source.due || "None";
      const legacyId = String(value.id);
      const migrationKey = createHash("sha256").update(`${legacyId}|${String(value.name).trim().toLowerCase()}|${String(value.company).trim().toLowerCase()}`).digest("hex");
      const existing = await db.lead.findFirst({ where: { name: value.name, company: value.company } });
      if (existing) { skipped += 1; continue; }
      try { await db.lead.create({ data: { id: randomUUID(), ...source, legacyId, migrationKey, createdAt: new Date(), updatedAt: new Date() } }); imported += 1; } catch (error) { if (error.code === "P2002") skipped += 1; else throw error; }
    }
    await writeAudit("lead.import", `${imported} existing leads imported; ${skipped} skipped`);
    res.status(201).json({ imported, skipped });
  } catch (err) { next(err); }
});

router.get("/jobs", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const where = {}, term = String(req.query.q || "").trim().slice(0, 100);
    if (term) where.OR = ["title", "department", "location"].map((field) => ({ [field]: { contains: term, mode: "insensitive" } }));
    if (["Draft", "Published", "Closed", "Deleted"].includes(String(req.query.status))) where.status = String(req.query.status);
    else if (String(req.query.status) !== "All") where.status = { not: "Deleted" };
    if (req.query.employmentType) where.employmentType = String(req.query.employmentType).slice(0, 100);
    const from = req.query.from ? new Date(String(req.query.from)) : null, to = req.query.to ? new Date(`${String(req.query.to)}T23:59:59.999`) : null;
    if ((from && !Number.isNaN(from.valueOf())) || (to && !Number.isNaN(to.valueOf()))) where.createdAt = { ...(from && !Number.isNaN(from.valueOf()) ? { gte: from } : {}), ...(to && !Number.isNaN(to.valueOf()) ? { lte: to } : {}) };
    const order = String(req.query.sort) === "oldest" ? "asc" : "desc";
    const [total, allJobs, totalJobs, publishedJobs, draftJobs, closedJobs, deletedJobs, types] = await Promise.all([
      db.job.count({ where }),
      db.job.findMany({ where, orderBy: [{ createdAt: order }, { id: order }], skip: (page - 1) * limit, take: limit, include: { _count: { select: { applications: true } } } }),
      db.job.count(), db.job.count({ where: { status: "Published" } }), db.job.count({ where: { status: "Draft" } }), db.job.count({ where: { status: "Closed" } }), db.job.count({ where: { status: "Deleted" } }),
      db.job.findMany({ distinct: ["employmentType"], select: { employmentType: true }, orderBy: { employmentType: "asc" } }),
    ]);
    res.json({ items: allJobs.map(({ _count, ...job }) => ({ ...idView(job), applicationsCount: _count.applications })), total, page, pages: Math.max(1, Math.ceil(total / limit)), employmentTypes: types.map((v) => v.employmentType).filter(Boolean), stats: { total: totalJobs, published: publishedJobs, draft: draftJobs, closed: closedJobs, deleted: deletedJobs } });
  } catch (e) { next(e); }
});
router.post("/jobs", async (req, res, next) => {
  try {
    const j = req.body;
    for (const k of ["title", "department", "location", "employmentType", "description"]) if (!validString(j?.[k], 5000)) return fail(res, 400, `${k} is required.`);
    if (j.applicationMethod && !["WEBSITE", "EXTERNAL", "BOTH"].includes(j.applicationMethod)) return fail(res, 400, "Invalid application method.");
    if (["EXTERNAL", "BOTH"].includes(j.applicationMethod) && !isHttpsUrl(j.applicationUrl)) return fail(res, 400, "External application methods require a valid HTTPS form URL.");
    if (j.applicationUrl && !isHttpsUrl(j.applicationUrl)) return fail(res, 400, "Application URL must be a valid HTTPS URL.");
    if (j.applicationDeadline && Number.isNaN(new Date(j.applicationDeadline).valueOf())) return fail(res, 400, "Application deadline is invalid.");
    const now = new Date(); const status = ["Draft", "Published", "Closed"].includes(j.status) ? j.status : "Draft";
    const doc = { id: randomUUID(), title: j.title.trim(), department: j.department.trim(), location: j.location.trim(), employmentType: j.employmentType.trim(), compensation: String(j.compensation || "").slice(0, 200), description: j.description.trim(), requirements: Array.isArray(j.requirements) ? j.requirements.filter((v) => typeof v === "string").slice(0, 100) : [], applicationUrl: String(j.applicationUrl || "").trim(), applicationMethod: j.applicationMethod || (j.applicationUrl ? "EXTERNAL" : "WEBSITE"), ...(j.applicationDeadline ? { applicationDeadline: new Date(j.applicationDeadline) } : {}), status, ...(status === "Published" ? { publishedAt: now } : {}), ...(status === "Closed" ? { closedAt: now, statusBeforeClose: "Draft" } : {}), createdAt: now, updatedAt: now };
    const item = await db.$transaction(async (tx) => { const saved = await tx.job.create({ data: doc }); await tx.auditLog.create({ data: { id: randomUUID(), type: "job.created", details: saved.title, actor: req.admin.adminId } }); if (status === "Published") await createNotification(tx, { eventKey: `job-published:${saved.id}:${saved.updatedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: "Job published", message: `${saved.title} was published.`, relatedEntityType: "job", relatedEntityId: saved.id, actorAdminId: req.admin.id }); return saved; }); res.status(201).json({ item: idView(item) });
  } catch (e) { next(e); }
});
router.put("/jobs/:id", async (req, res, next) => {
  try { const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid job id."); const body = req.body || {}, allowed = ["title", "department", "location", "employmentType", "compensation", "description", "requirements", "applicationUrl", "applicationMethod", "applicationDeadline", "status"], u = Object.fromEntries(allowed.filter((key) => key in body).map((key) => [key, body[key]]));
    for (const k of ["title", "department", "location", "employmentType", "description"]) if (k in u && !validString(u[k], 5000)) return fail(res, 400, `${k} is required.`);
    if (u.applicationUrl && !isHttpsUrl(u.applicationUrl)) return fail(res, 400, "Application URL must be a valid HTTPS URL.");
    if (u.applicationMethod && !["WEBSITE", "EXTERNAL", "BOTH"].includes(u.applicationMethod)) return fail(res, 400, "Invalid application method.");
    if (u.applicationDeadline) { if (Number.isNaN(new Date(u.applicationDeadline).valueOf())) return fail(res, 400, "Application deadline is invalid."); u.applicationDeadline = new Date(u.applicationDeadline); }
    if (u.status && !["Draft", "Published", "Closed"].includes(u.status)) return fail(res, 400, "Invalid job status.");
    if (u.requirements && !Array.isArray(u.requirements)) return fail(res, 400, "Requirements must be a list.");
    const existing = await db.job.findFirst({ where: { id, status: { not: "Deleted" } } }); if (!existing) return fail(res, 404, "Job not found.");
    if (["EXTERNAL", "BOTH"].includes(u.applicationMethod || existing.applicationMethod) && !isHttpsUrl(u.applicationUrl || existing.applicationUrl)) return fail(res, 400, "External application methods require a valid HTTPS form URL.");
    const now = new Date(); u.updatedAt = now;
    if (u.status === "Published" && existing.status !== "Published") u.publishedAt = now;
    if (u.status === "Closed" && existing.status !== "Closed") { u.closedAt = now; u.statusBeforeClose = existing.status; }
    if (u.status && u.status !== "Closed" && existing.status === "Closed") { u.closedAt = null; u.statusBeforeClose = null; }
    if (u.applicationDeadline === "") u.applicationDeadline = null;
    const item = await db.$transaction(async (tx) => { const saved = await tx.job.update({ where: { id }, data: u }); await tx.auditLog.create({ data: { id: randomUUID(), type: "job.updated", details: saved.title, actor: req.admin.adminId } }); if (u.status && u.status !== existing.status) await createNotification(tx, { eventKey: `job-status:${saved.id}:${saved.updatedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: saved.status === "Published" ? "Job published" : saved.status === "Closed" ? "Job unpublished" : "Job unpublished", message: `${saved.title} status changed from ${existing.status} to ${saved.status}.`, relatedEntityType: "job", relatedEntityId: saved.id, actorAdminId: req.admin.id }); else if (Object.keys(u).some(key => key !== "updatedAt")) await createNotification(tx, { eventKey: `job-updated:${saved.id}:${saved.updatedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: "Job updated", message: `${saved.title} was updated.`, relatedEntityType: "job", relatedEntityId: saved.id, actorAdminId: req.admin.id }); return saved; }); res.json({ item: idView(item) }); }
  catch (e) { next(e); }
});
router.delete("/jobs/:id", async (req, res, next) => { try { const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid job id."); const current = await db.job.findFirst({ where: { id, status: { not: "Deleted" } } }); if (!current) return fail(res, 404, "Job not found."); const item = await db.$transaction(async (tx) => { const saved = await tx.job.update({ where: { id }, data: { previousStatus: current.status, status: "Deleted", deletedAt: new Date(), deletedBy: req.admin.adminId } }); await tx.auditLog.create({ data: { id: randomUUID(), type: "job.trashed", details: saved.title, actor: req.admin.adminId } }); return saved; }); res.json({ item: idView(item) }); } catch (e) { next(e); } });
router.patch("/jobs/:id/restore", async (req, res, next) => { try { const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid job id."); const current = await db.job.findFirst({ where: { id, status: "Deleted" } }); if (!current) return fail(res, 404, "Deleted job not found."); const item = await db.$transaction(async (tx) => { const saved = await tx.job.update({ where: { id }, data: { status: ["Draft", "Published", "Closed"].includes(current.previousStatus) ? current.previousStatus : "Draft", previousStatus: null, deletedAt: null, deletedBy: null } }); await tx.auditLog.create({ data: { id: randomUUID(), type: "job.restored", details: saved.title, actor: req.admin.adminId } }); return saved; }); res.json({ item: idView(item) }); } catch (e) { next(e); } });
router.patch("/jobs/:id/reopen", async (req, res, next) => { try { const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid job id."); const current = await db.job.findFirst({ where: { id, status: "Closed" } }); if (!current) return fail(res, 404, "Closed job not found."); const status = ["Draft", "Published"].includes(current.statusBeforeClose) ? current.statusBeforeClose : "Draft"; const item = await db.$transaction(async (tx) => { const saved = await tx.job.update({ where: { id }, data: { status, closedAt: null, statusBeforeClose: null } }); await tx.auditLog.create({ data: { id: randomUUID(), type: "job.reopened", details: saved.title, actor: req.admin.adminId } }); return saved; }); res.json({ item: idView(item) }); } catch (e) { next(e); } });
router.delete("/jobs/:id/permanent", async (req, res, next) => { try { const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid job id."); const current = await db.job.findFirst({ where: { id, status: "Deleted" } }); if (!current) return fail(res, 404, "Trashed job not found."); await db.$transaction(async (tx) => { await tx.job.delete({ where: { id } }); await tx.auditLog.create({ data: { id: randomUUID(), type: "job.permanently_deleted", details: current.title, actor: req.admin.adminId } }); }); res.json({ ok: true }); } catch (e) { next(e); } });

router.get("/applications", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const where = {}, and = [];
    if (req.query.id) { const id = toId(req.query.id); if (!id) return fail(res, 400, "Invalid application id."); where.id = id; }
    if (req.query.status && req.query.status !== "All") where.status = String(req.query.status);
    if (req.query.source && req.query.source !== "All") { const source = String(req.query.source); where.source = source === "Website" ? "website" : source === "Google Forms" ? "google-sheets" : source; }
    if (req.query.jobId) { const jobId = toId(req.query.jobId); if (!jobId) return fail(res, 400, "Invalid job id."); const job = await db.job.findUnique({ where: { id: jobId }, select: { title: true } }); and.push({ OR: [{ jobId }, ...(job ? [{ jobTitle: { equals: job.title, mode: "insensitive" } }] : [])] }); }
    if (req.query.q) { const term = String(req.query.q).trim().slice(0, 100); and.push({ OR: ["name", "email", "phone", "jobTitle", "applicationReference"].map(field => ({ [field]: { contains: term, mode: "insensitive" } })) }); }
    if (and.length) where.AND = and;
    const direction = String(req.query.sort) === "oldest" ? "asc" : "desc";
    const [total, items, jobOptions] = await Promise.all([
      db.jobApplication.count({ where }),
      db.jobApplication.findMany({ where, orderBy: [{ submittedAt: direction }, { id: direction }], skip: (page - 1) * limit, take: limit, include: { job: { select: { id: true, title: true, department: true } } } }),
      db.job.findMany({ where: { status: { not: "Deleted" } }, select: { id: true, title: true }, orderBy: { title: "asc" } }),
    ]);
    res.json({ items: items.map(applicationView), total, page, pages: Math.max(1, Math.ceil(total / limit)), jobOptions });
  } catch (e) { next(e); }
});
router.get("/applications/:id", async (req, res, next) => {
  try { const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid application id."); const item = await db.jobApplication.findUnique({ where: { id }, include: { documents: { select: { id: true, filename: true, contentType: true, size: true, createdAt: true } }, job: { select: { id: true, title: true, department: true, location: true } } } }); if (!item) return fail(res, 404, "Application not found."); res.json({ item: applicationView(item) }); }
  catch (e) { next(e); }
});
router.patch("/applications/:id", async (req, res, next) => { try { if (!["New", "Shortlisted", "Rejected", "Selected"].includes(req.body?.status)) return fail(res, 400, "Invalid application status."); const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid application id."); let item; try { item = await db.$transaction(async (tx) => { const saved = await tx.jobApplication.update({ where: { id }, data: { status: req.body.status } }); await tx.auditLog.create({ data: { id: randomUUID(), type: "application.status", details: `${saved.name}: ${saved.status}` } }); return saved; }); } catch (error) { if (error.code === "P2025") return fail(res, 404, "Application not found."); throw error; } res.json({ item: applicationView(item) }); } catch (e) { next(e); } });
router.get("/applications/:id/resume", async (req, res, next) => { try { const id = toId(req.params.id); if (!id) return fail(res, 404, "Resume not found."); const item = await db.jobApplication.findUnique({ where: { id }, select: { resumeName: true, resumeType: true, resumeSize: true, resumeData: true } }); if (!item?.resumeData) return fail(res, 404, "Resume not found."); const filename = (item.resumeName || "resume").replace(/["\\\r\n]/g, "_"); res.setHeader("Content-Type", item.resumeType || "application/octet-stream"); res.setHeader("Content-Length", item.resumeSize || item.resumeData.length); res.setHeader("Content-Disposition", `${req.query.inline === "true" && item.resumeType === "application/pdf" ? "inline" : "attachment"}; filename="${filename}"`); res.setHeader("Cache-Control", "private, no-store"); res.send(Buffer.from(item.resumeData)); } catch (e) { next(e); } });
router.get("/applications/:id/documents/:documentId", async (req, res, next) => { try { const id = toId(req.params.id), documentId = toId(req.params.documentId); if (!id || !documentId) return fail(res, 404, "Document not found."); const item = await db.jobApplicationDocument.findFirst({ where: { id: documentId, applicationId: id } }); if (!item) return fail(res, 404, "Document not found."); const filename = item.filename.replace(/["\\\r\n]/g, "_"); res.setHeader("Content-Type", item.contentType); res.setHeader("Content-Length", item.size); res.setHeader("Content-Disposition", `attachment; filename="${filename}"`); res.setHeader("Cache-Control", "private, no-store"); res.send(Buffer.from(item.data)); } catch (e) { next(e); } });
router.post("/applications/sync-sheets", async (_req, res, next) => {
  try {
    if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON || !process.env.GOOGLE_SHEETS_SPREADSHEET_ID || !process.env.GOOGLE_SHEETS_RANGE) return fail(res, 503, "Google Sheets sync is not configured on the server.");
    const account = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    if (!account.client_email || !account.private_key) return fail(res, 503, "Google service account configuration is invalid.");
    const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: account.client_email, scope: "https://www.googleapis.com/auth/spreadsheets.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
    const signer = createSign("RSA-SHA256"); signer.update(unsigned);
    const assertion = `${unsigned}.${signer.sign(account.private_key, "base64url")}`;
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }) });
    if (!tokenResponse.ok) return fail(res, 502, "Google authentication failed. Check the service account and Sheets access.");
    const { access_token } = await tokenResponse.json();
    const range = encodeURIComponent(process.env.GOOGLE_SHEETS_RANGE);
    const sheetResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEETS_SPREADSHEET_ID)}/values/${range}`, { headers: { Authorization: `Bearer ${access_token}` } });
    if (!sheetResponse.ok) return fail(res, 502, "Google Sheets could not be read. Check spreadsheet sharing and range settings.");
    const rows = (await sheetResponse.json()).values || [];
    if (rows.length < 2) return res.json({ imported: 0 });
    const header = rows[0].map((v) => String(v).trim().toLowerCase());
    const column = (...names) => header.findIndex((v) => names.includes(v));
    const cell = (row, ...names) => { const index = column(...names); return index < 0 ? "" : String(row[index] || "").trim(); };
    let imported = 0;
    for (let i = 1; i < rows.length; i += 1) {
      const row = rows[i];
      const email = cell(row, "email", "email address").toLowerCase();
      const name = cell(row, "name", "candidate name", "full name") || email;
      if (!email || !name) continue;
      const rowNumber = i + 1;
      const phone = cell(row, "phone", "phone number", "mobile");
      const jobTitle = cell(row, "job", "job title", "position", "applied job");
      const submittedRaw = cell(row, "timestamp", "submitted at", "submission date");
      const answers = header.slice(0, 100).map((question, index) => ({ question: question || `Question ${index + 1}`, answer: String(row[index] || "").trim().slice(0, 5000) }));
      const identity = [email, submittedRaw.toLowerCase(), phone, jobTitle.toLowerCase()].join("|");
      const sourceKey = `${process.env.GOOGLE_SHEETS_SPREADSHEET_ID}:${createHash("sha256").update(identity).digest("hex")}`;
      const responseUrl = process.env.GOOGLE_SHEETS_GID ? `https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEETS_SPREADSHEET_ID}/edit#gid=${process.env.GOOGLE_SHEETS_GID}&range=A${rowNumber}` : `https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEETS_SPREADSHEET_ID}/edit`;
      const submittedAt = new Date(submittedRaw || Date.now());
      const data = { source: "google-sheets", sourceKey, name, email, phone, jobTitle, submittedAt, responseUrl, extra: { answers }, updatedAt: new Date() };
      const stableMatch = await db.jobApplication.findUnique({ where: { sourceKey } });
      let legacyMatch = stableMatch;
      if (!legacyMatch) legacyMatch = await db.jobApplication.findFirst({ where: { source: "google-sheets", email, phone, jobTitle, ...(submittedRaw ? { submittedAt } : {}) } });
      if (legacyMatch) await db.jobApplication.update({ where: { id: legacyMatch.id }, data });
      else await db.$transaction(async (tx) => { const inserted = await tx.jobApplication.create({ data: { id: randomUUID(), applicationReference: `VRX-APP-${new Date().getFullYear()}-${randomBytes(8).toString("hex").toUpperCase()}`, ...data, status: "New", createdAt: new Date() } }); await createNotification(tx, { eventKey: `job-application:${inserted.id}`, type: "JOB_APPLICATION", title: "New Google Forms Application", message: `${inserted.name} applied for ${inserted.jobTitle || "a role"}.`, relatedEntityType: "job_application", relatedEntityId: inserted.id }); });
      imported += 1;
    }
    await writeAudit("applications.sync", `${imported} applications synced from Google Sheets`);
    res.json({ imported });
  } catch (err) { next(err); }
});

router.get("/content/:section", async (req, res, next) => { try { const item = await db.websiteContent.findUnique({ where: { section: req.params.section } }); res.json({ item: item?.value ?? null, configured: Boolean(item) }); } catch (e) { next(e); } });
router.put("/content/:section", async (req, res, next) => { try { const section = req.params.section; if (!/^(usp|team|strategy|how-we-work|monitoring|general)$/.test(section)) return fail(res, 404, "Unknown content section."); const saved = await db.$transaction(async (tx) => { const item = await tx.websiteContent.upsert({ where: { section }, update: { value: req.body, updatedBy: req.admin.email }, create: { id: randomUUID(), section, value: req.body, updatedBy: req.admin.email } }); await tx.auditLog.create({ data: { id: randomUUID(), type: "content.updated", details: section, actor: req.admin.adminId } }); await createNotification(tx, { eventKey: `website-content:${section}:${item.updatedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: "Website content updated", message: `The ${section} website content section was updated.`, relatedEntityType: "website_content", relatedEntityId: section, actorAdminId: req.admin.id }); return item; }); res.json({ ok: true, updatedAt: saved.updatedAt }); } catch (e) { next(e); } });
router.get("/system-settings", async (req, res, next) => {
  if (!requireMainAdmin(req, res)) return;
  try {
    const doc = await db.siteSettings.findUnique({ where: { key: "system" } });
    const smtpConfigured = validateSmtpConfiguration().valid;
    res.json({ settings: doc?.value ?? {}, configured: Boolean(doc), smtp: { configured: smtpConfigured, source: "environment" }, securityPolicy: { sessionTimeoutHours: 8, passwordMinimumLength: 14, passwordComplexity: "Uppercase, lowercase, number and symbol", loginAttemptLimit: 10, loginAttemptWindowMinutes: 15 } });
  } catch (e) { next(e); }
});
router.put("/system-settings", async (req, res, next) => {
  if (!requireMainAdmin(req, res)) return;
  try {
    const current = await db.siteSettings.findUnique({ where: { key: "system" } });
    const result = validateSystemSettings(req.body, current?.value);
    if (result.error) return fail(res, 400, result.error);
    await db.$transaction(async tx => {
      const updated = await tx.siteSettings.upsert({ where: { key: "system" }, update: { value: result.settings, updatedBy: req.admin.email }, create: { id: randomUUID(), key: "system", value: result.settings, updatedBy: req.admin.email } });
      await tx.auditLog.create({ data: { id: randomUUID(), type: "system.settings.updated", details: `System settings updated: ${Object.keys(req.body || {}).join(", ").slice(0, 240)}`, actor: req.admin.adminId } });
      if (JSON.stringify(current?.value ?? {}) !== JSON.stringify(result.settings)) await createNotification(tx, { eventKey: `system-settings:${updated.updatedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: "System settings updated", message: `Important System Settings were updated (${Object.keys(req.body || {}).join(", ").slice(0, 120)}).`, relatedEntityType: "system_settings", relatedEntityId: "system", actorAdminId: req.admin.id });
    });
    res.json({ ok: true, settings: result.settings });
  } catch (e) { next(e); }
});
router.get("/system-info", async (req, res, next) => {
  if (!requireMainAdmin(req, res)) return;
  try {
    const checkedAt = new Date().toISOString();
    await db.$queryRaw`SELECT 1`;
    res.json({ info: { applicationName: "VorldX Reach", applicationVersion: process.env.npm_package_version || "Not specified", environment: process.env.NODE_ENV || "development", apiHealth: "Healthy", database: "Connected", lastSuccessfulDatabaseCheck: checkedAt } });
  } catch (error) {
    if (error?.code === "P2022") return next(error);
    res.json({ info: { applicationName: "VorldX Reach", applicationVersion: process.env.npm_package_version || "Not specified", environment: process.env.NODE_ENV || "development", apiHealth: "Healthy", database: "Unavailable", lastSuccessfulDatabaseCheck: null } });
  }
});
router.get("/demo-onboarding-requests/export.csv", async (req, res, next) => {
  try {
    const invalidFilter = invalidDemoOnboardingFilter(req.query); if (invalidFilter) return fail(res, 400, invalidFilter);
    const where = demoOnboardingWhere(req.query);
    const headers = ["Reference ID", "Request Type", "Name", "Email", "Phone", "Company", "Submission Date", "Status"];
    const direction = String(req.query.sort) === "oldest" ? "asc" : "desc";
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=demo-onboarding-requests.csv");
    res.write(`\uFEFF${headers.map(csvCell).join(",")}\r\n`);
    for (let skip = 0;; skip += 500) {
      const batch = await db.demoOnboardingRequest.findMany({ where, orderBy: [{ submittedAt: direction }, { id: direction }], skip, take: 500, select: { referenceNumber: true, requestType: true, name: true, email: true, phone: true, company: true, submittedAt: true, status: true } });
      if (!batch.length) break;
      for (const item of batch) res.write(`${[item.referenceNumber, item.requestType, item.name, item.email, item.phone, item.company, item.submittedAt.toISOString(), item.status].map(csvCell).join(",")}\r\n`);
    }
    res.end();
  } catch (e) { next(e); }
});
router.get("/demo-onboarding-requests", async (req, res, next) => {
  try {
    const invalidFilter = invalidDemoOnboardingFilter(req.query); if (invalidFilter) return fail(res, 400, invalidFilter);
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const where = demoOnboardingWhere(req.query), direction = String(req.query.sort) === "oldest" ? "asc" : "desc";
    const [total, items, counts] = await Promise.all([
      db.demoOnboardingRequest.count({ where }),
      db.demoOnboardingRequest.findMany({ where, orderBy: [{ submittedAt: direction }, { id: direction }], skip: (page - 1) * limit, take: limit, select: { id: true, referenceNumber: true, requestType: true, name: true, email: true, phone: true, company: true, status: true, submittedAt: true } }),
      Promise.all([db.demoOnboardingRequest.count(), ...demoOnboardingStatuses.map(status => db.demoOnboardingRequest.count({ where: { status } }))]),
    ]);
    res.json({ items, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)), counts: Object.fromEntries(["total", ...demoOnboardingStatuses].map((key, index) => [key, counts[index]])) });
  } catch (e) { next(e); }
});
router.get("/demo-onboarding-requests/:id", async (req, res, next) => {
  try {
    const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid request id.");
    const item = await db.demoOnboardingRequest.findUnique({ where: { id }, include: { statusHistory: { orderBy: { createdAt: "desc" } } } });
    if (!item) return fail(res, 404, "Request not found.");
    res.json({ item });
  } catch (e) { next(e); }
});
router.patch("/demo-onboarding-requests/:id", async (req, res, next) => {
  try {
    const id = toId(req.params.id); if (!id) return fail(res, 400, "Invalid request id.");
    const status = req.body?.status, hasStatus = status !== undefined, hasNotes = req.body?.internalNotes !== undefined;
    if ((!hasStatus && !hasNotes) || (hasStatus && !demoOnboardingStatuses.includes(status))) return fail(res, 400, "Provide a valid request status or internal note.");
    if (hasNotes && (typeof req.body.internalNotes !== "string" || req.body.internalNotes.length > 10000)) return fail(res, 400, "Internal notes must be 10,000 characters or fewer.");
    const item = await db.$transaction(async tx => {
      const current = await tx.demoOnboardingRequest.findUnique({ where: { id } });
      if (!current) return null;
      const changedAt = new Date();
      const updated = await tx.demoOnboardingRequest.update({ where: { id }, data: { ...(hasStatus ? { status } : {}), ...(hasNotes ? { internalNotes: cleanText(req.body.internalNotes, 10000) } : {}), updatedAt: changedAt } });
      if (hasStatus && status !== current.status) {
        await tx.demoOnboardingStatusHistory.create({ data: { id: randomUUID(), requestId: id, oldStatus: current.status, newStatus: status, changedBy: req.admin.adminId, createdAt: changedAt } });
        await tx.auditLog.create({ data: { id: randomUUID(), type: "demo_onboarding.status", details: `${current.referenceNumber}: ${current.status} -> ${status}`, actor: req.admin.adminId, createdAt: changedAt } });
        await createNotification(tx, { eventKey: `demo-status:${id}:${changedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: "Demo request status updated", message: `${current.referenceNumber} status changed from ${current.status} to ${status}.`, relatedEntityType: "demo_onboarding_request", relatedEntityId: id, actorAdminId: req.admin.id });
      }
      if (hasNotes && req.body.internalNotes !== current.internalNotes) await tx.auditLog.create({ data: { id: randomUUID(), type: "demo_onboarding.notes", details: `Internal notes updated for ${current.referenceNumber}`, actor: req.admin.adminId, createdAt: changedAt } });
      return tx.demoOnboardingRequest.findUnique({ where: { id: updated.id }, include: { statusHistory: { orderBy: { createdAt: "desc" } } } });
    });
    if (!item) return fail(res, 404, "Request not found.");
    res.json({ item });
  } catch (e) { next(e); }
});
router.get("/settings", async (_req, res, next) => { try { const doc = await db.siteSettings.findUnique({ where: { key: "public" } }); res.json({ settings: doc?.value ?? null, configured: Boolean(doc) }); } catch (e) { next(e); } });
router.put("/settings", async (req, res, next) => { try { await db.$transaction(async (tx) => { const current = await tx.siteSettings.findUnique({ where: { key: "public" }, select: { value: true } }); const changed = JSON.stringify(current?.value ?? null) !== JSON.stringify(req.body ?? null); const updated = await tx.siteSettings.upsert({ where: { key: "public" }, update: { value: req.body, updatedBy: req.admin.email }, create: { id: randomUUID(), key: "public", value: req.body, updatedBy: req.admin.email } }); await tx.auditLog.create({ data: { id: randomUUID(), type: "settings.updated", details: "Public site settings updated", actor: req.admin.adminId } }); if (changed) await createNotification(tx, { eventKey: `public-settings:${updated.updatedAt.toISOString()}`, type: "ADMIN_ACTIVITY", title: "Website configuration updated", message: "Important public website settings were changed.", relatedEntityType: "system_settings", relatedEntityId: "public", actorAdminId: req.admin.id }); }); res.json({ ok: true }); } catch (e) { next(e); } });
router.get("/analytics", async (req, res, next) => { try { const from = req.query.from ? new Date(String(req.query.from)) : null, to = req.query.to ? new Date(`${String(req.query.to)}T23:59:59.999Z`) : null; const range = from || to ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : undefined; const appRange = from || to ? { submittedAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : undefined; const [leads, jobs, applications, activities] = await Promise.all([db.lead.findMany({ where: range, orderBy: { updatedAt: "desc" } }), db.job.count({ where: range }), db.jobApplication.count({ where: appRange }), db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 })]); const active = leads.filter((v) => !["Won", "Lost"].includes(v.stage)); const owners = new Set(active.map((v) => v.owner).filter((v) => v && v !== "Unassigned")); const stageCounts = Object.fromEntries(["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"].map((s) => [s, leads.filter((v) => v.stage === s).length])); const pipelineValue = active.reduce((n, v) => n + (Number(v.value) || 0), 0); res.json({ metrics: { totalLeads: leads.length, activeDeals: active.length, closedWon: stageCounts.Won || 0, salesReps: owners.size, pipelineValue, jobs, applications, stageCounts }, recentLeads: leads.slice(0, 8).map(idView), activities: activities.map(idView) }); } catch (e) { next(e); } });
app.use("/api/admin", router);

app.get("/sitemap.xml", async (_req, res, next) => {
  try {
    const published = await db.job.findMany({ where: { status: "Published" }, orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }] });
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300");
    res.send(buildSitemapXml(published, process.env.PUBLIC_SITE_URL || "https://www.vorldxreach.com"));
  } catch (e) { next(e); }
});
app.get("/api/public/jobs", async (_req, res, next) => { try { res.json({ items: (await db.job.findMany({ where: { status: "Published" }, orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }] })).map(publicJobView) }); } catch (e) { next(e); } });
app.get("/api/public/jobs/:id", async (req, res, next) => { try { const id = toId(req.params.id); if (!id) return fail(res, 404, "Job posting not found."); const item = await db.job.findFirst({ where: { id, status: "Published" } }); if (!item) return fail(res, 404, "Job posting not found."); res.json({ item: publicJobView(item) }); } catch (e) { next(e); } });
app.post("/api/public/sales-network-applications", rateLimit("sales-network-application", 5, 15 * 60_000, "Too many registration attempts. Please try again in a little while."), async (req, res, next) => {
  try {
    const body = req.body || {};
    const makeReference = () => `VRX-SN-${randomInt(1000, 10000)}`;
    if (typeof body.honeypot === "string" && body.honeypot.trim()) return res.status(201).json({ ok: true, reference: makeReference() });
    const optionalTextLimits = { currentCompany: 160, previousExperience: 4000, salesSkills: 3000, communicationSkills: 2000, linkedinUrl: 500, portfolioUrl: 500, additionalInformation: 4000 };
    if (Object.entries(optionalTextLimits).some(([key, limit]) => body[key] !== undefined && body[key] !== null && body[key] !== "" && (typeof body[key] !== "string" || body[key].trim().length > limit))) return fail(res, 400, "One or more optional fields contain invalid or oversized text.");
    const text = (value, max, required = false) => {
      if (value === undefined || value === null || value === "") return required ? null : null;
      if (typeof value !== "string" || value.trim().length > max) return null;
      const trimmed = value.trim();
      return required && !trimmed ? null : trimmed || null;
    };
    const fullName = text(body.fullName, 160, true);
    const email = text(body.email, 254, true)?.toLowerCase();
    const phone = text(body.phone, 40, true);
    const city = text(body.city, 120, true);
    const state = text(body.state, 120, true);
    const currentOccupation = text(body.currentOccupation, 160, true);
    const experienceType = text(body.experienceType, 20, true);
    const totalSalesExperience = text(body.totalSalesExperience, 80, true);
    const highestEducation = text(body.highestEducation, 160, true);
    const preferredWorkType = text(body.preferredWorkType, 20, true);
    const productCategories = body.productCategories;
    const salesSkills = text(body.salesSkills, 3000) || "";
    const communicationSkills = text(body.communicationSkills, 2000) || "";
    const currentCompany = text(body.currentCompany, 160);
    const previousExperience = text(body.previousExperience, 4000);
    const additionalInformation = text(body.additionalInformation, 4000);
    const linkedinUrl = text(body.linkedinUrl, 500);
    const portfolioUrl = text(body.portfolioUrl, 500);
    const phoneDigits = typeof phone === "string" ? phone.replace(/\D/g, "") : "";
    const urlIsValid = (value) => { if (!value) return true; try { const url = new URL(value); return url.protocol === "https:" && Boolean(url.hostname); } catch { return false; } };
    if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !phone || !/^\+?[\d\s().-]+$/.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15 || !city || !state) return fail(res, 400, "Check your name, email, mobile number, city and state, then try again.");
    if (!currentOccupation || !salesExperienceTypes.includes(experienceType) || !["No experience", "Less than 1 year", "1â€“2 years", "3â€“5 years", "6â€“10 years", "More than 10 years"].includes(totalSalesExperience) || !highestEducation) return fail(res, 400, "Check your occupation, experience and education details.");
    if (experienceType === "Fresher" && totalSalesExperience !== "No experience") return fail(res, 400, "Select â€˜No experienceâ€™ for a fresher application.");
    if (!salesWorkTypes.includes(preferredWorkType) || !Array.isArray(productCategories) || productCategories.length < 1 || productCategories.length > salesProductCategories.length || productCategories.some((category) => !salesProductCategories.includes(category)) || new Set(productCategories).size !== productCategories.length) return fail(res, 400, "Select a valid work type and at least one product category.");
    if (!urlIsValid(linkedinUrl) || !urlIsValid(portfolioUrl)) return fail(res, 400, "LinkedIn and portfolio links must use a valid HTTPS URL.");
    if (body.termsAccepted !== true || body.privacyConsent !== true) return fail(res, 400, "Accept the terms and privacy consent before submitting.");

    const dedupeKey = createHash("sha256").update(`${email}|${phoneDigits}`).digest("hex");
    const existingApplication = await db.salesNetworkApplication.findUnique({ where: { dedupeKey }, select: { id: true } });
    if (existingApplication) return fail(res, 409, "An application with this email address and mobile number has already been submitted.");
    const createdAt = new Date();
    const id = randomUUID();
    const data = {
      id, dedupeKey, fullName, email, phone: phone.trim(), city, state, currentOccupation,
      experienceType, totalSalesExperience, currentCompany, highestEducation, previousExperience,
      preferredWorkType, productCategories, salesSkills, communicationSkills, linkedinUrl, portfolioUrl,
      additionalInformation, termsAccepted: true, privacyConsent: true, status: "NEW", internalNotes: "",
      submittedAt: createdAt, updatedAt: createdAt,
    };
    let reference = "";
    let created = false;
    for (let attempt = 0; attempt < 30 && !created; attempt += 1) {
      reference = makeReference();
      if (await db.salesNetworkApplication.findUnique({ where: { reference }, select: { id: true } })) continue;
      try {
        await db.$transaction(async (tx) => {
          await tx.salesNetworkApplication.create({ data: { ...data, reference } });
          await tx.salesNetworkApplicationHistory.create({ data: { id: randomUUID(), applicationId: id, previousStatus: null, newStatus: "NEW", changedBy: "candidate", createdAt } });
          await tx.auditLog.create({ data: { id: randomUUID(), type: "sales-network.received", details: `Sales Network application ${reference} received`, actor: "candidate", createdAt } });
          await createNotification(tx, { eventKey: `sales-network-application:${id}`, type: "SALES_NETWORK_APPLICATION", title: "New Sales Network Application", message: `${fullName} (${email}) submitted application ${reference}.`, relatedEntityType: "sales_network_application", relatedEntityId: id });
        });
        created = true;
      } catch (error) {
        if (error?.code !== "P2002") throw error;
        const duplicate = await db.salesNetworkApplication.findUnique({ where: { dedupeKey }, select: { id: true } });
        if (duplicate) return fail(res, 409, "An application with this email address and mobile number has already been submitted.");
      }
    }
    if (!created) return fail(res, 503, "Could not allocate a unique application reference. Please try again.");
    res.status(201).json({ ok: true, reference });
  } catch (err) { next(err); }
});
app.get("/api/public/settings", async (_req, res, next) => { try { const doc = await db.siteSettings.findUnique({ where: { key: "public" } }); res.json({ settings: doc?.value ?? null }); } catch (e) { next(e); } });
app.get("/api/public/system-config", async (_req, res, next) => { try { const doc = await db.siteSettings.findUnique({ where: { key: "system" }, select: { value: true } }); const value = doc?.value || {}; res.setHeader("Cache-Control", "public, max-age=60"); res.json({ general: value.general || {}, branding: value.branding || {}, seo: value.seo || {} }); } catch (e) { next(e); } });
app.get("/api/public/content/:section", async (req, res, next) => { try { const doc = await db.websiteContent.findUnique({ where: { section: req.params.section } }); res.json({ item: doc?.value ?? null }); } catch (e) { next(e); } });

app.use((err, _req, res, _next) => { console.error("Request failed:", err?.name || "Error", err?.code || "UNKNOWN"); res.status(500).json({ error: "The server could not complete this request." }); });

async function start() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required. Configure PostgreSQL in server/.env.");
  if (String(process.env.SESSION_SECRET || "").length < 32) throw new Error("Set SESSION_SECRET to a random value of at least 32 characters.");
  validateSecurityConfiguration();
  const smtpValidation = validateSmtpConfiguration();
  if (!smtpValidation.configured) console.warn("Gmail SMTP is not configured; Admin credentials emails will not be delivered until SMTP is configured.");
  else if (!smtpValidation.valid) console.warn("Gmail SMTP configuration is incomplete or invalid; check the required SMTP settings. Credentials were not logged.");
  else console.log("Gmail SMTP configuration validated.");
  await db.$connect();
  const connectedDatabase = decodeURIComponent(new URL(process.env.DATABASE_URL).pathname.slice(1));
  console.log(`PostgreSQL connected to database "${connectedDatabase}"`);
  if (await db.admin.count() === 0) {
    const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    if (!email || String(process.env.ADMIN_INITIAL_PASSWORD || "").length < 14) throw new Error("For first startup, set ADMIN_EMAIL and an ADMIN_INITIAL_PASSWORD of at least 14 characters.");
    const credentials = await hashPassword(process.env.ADMIN_INITIAL_PASSWORD);
    await db.admin.create({ data: { id: randomUUID(), adminId: await generateAdminId(), email, name: email.split("@")[0], accountRole: "MAIN_ADMIN", accountStatus: "ACTIVE", ...credentials } });
  }
  app.listen(port, () => {
    console.log(`VorldX Reach API listening on ${port}`);
    if (smtpValidation.valid) verifySmtpConnection()
      .then(() => console.log("Gmail SMTP connection and authentication verified."))
      .catch(() => console.warn("Gmail SMTP connection or authentication check failed; invitation delivery may fail. Credentials were not logged."));
  });
}
start().catch((err) => { console.error(err.message); process.exit(1); });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, async () => { await db.$disconnect(); process.exit(0); });



