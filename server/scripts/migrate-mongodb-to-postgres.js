import { createHash, randomUUID } from "node:crypto";
import { MongoClient } from "mongodb";
import { Prisma, PrismaClient } from "../generated/prisma-admin/index.js";

const mongoUrl = process.env.MONGO_SOURCE_URI || process.env.MONGODB_URI;
const databaseName = process.env.MONGO_SOURCE_DATABASE || process.env.MONGODB_DATABASE || "vorldx_reach";
if (!mongoUrl) throw new Error("Set MONGO_SOURCE_URI temporarily to the existing MongoDB connection string.");
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL to the PostgreSQL target connection string.");

const mongo = new MongoClient(mongoUrl, { readPreference: "primary", serverSelectionTimeoutMS: 15000 });
const prisma = new PrismaClient();
const inserted = Object.fromEntries(["admins", "sessions", "leads", "jobs", "applications", "siteContent", "siteSettings", "activity"].map((name) => [name, 0]));
let orphanApplicationLinks = 0;
const idOf = (doc) => String(doc._id || randomUUID());
const dateOf = (value, fallback = new Date()) => { const date = value ? new Date(value) : fallback; return Number.isNaN(date.valueOf()) ? fallback : date; };
const plain = (value) => JSON.parse(JSON.stringify(value, (_key, item) => {
  if (item && item._bsontype === "ObjectId") return item.toString();
  if (item && item._bsontype === "Decimal128") return item.toString();
  if (item && item._bsontype === "Long") return item.toString();
  if (item && item._bsontype === "Binary") return { bsonBinaryBase64: item.value(true).toString("base64") };
  if (Buffer.isBuffer(item)) return { bsonBinaryBase64: item.toString("base64") };
  return item;
}));
const jsonValue = (value) => value == null ? Prisma.JsonNull : plain(value);
const without = (doc, keys) => Object.fromEntries(Object.entries(doc).filter(([key, value]) => !keys.includes(key) && value !== undefined));
const batches = async (collection, callback, size = 100) => {
  const cursor = collection.find({}, { noCursorTimeout: true });
  let batch = [];
  for await (const doc of cursor) { batch.push(doc); if (batch.length === size) { await callback(batch); batch = []; } }
  if (batch.length) await callback(batch);
};
const safelyCreate = async (model, data, source) => {
  try { await model.create({ data }); inserted[source] += 1; }
  catch (error) { if (error.code === "P2002" || error.code === "P2003") return false; throw error; }
  return true;
};

try {
  await mongo.connect();
  const source = mongo.db(databaseName);
  const counts = {};
  for (const name of Object.keys(inserted)) counts[name] = await source.collection(name).countDocuments();
  const adminIdsByEmail = new Map();
  await batches(source.collection("admins"), async (docs) => {
    for (const doc of docs) {
      const email = String(doc.email || "").trim().toLowerCase();
      const data = { id: idOf(doc), adminId: `VRX-${createHash("sha256").update(email).digest("hex").slice(0, 16).toUpperCase()}`, email, name: doc.name || null, accountRole: "INVITED_ADMIN", accountStatus: "ACTIVE", salt: String(doc.salt || ""), hash: String(doc.hash || ""), createdAt: dateOf(doc.createdAt), updatedAt: dateOf(doc.updatedAt, dateOf(doc.createdAt)) };
      if (!data.email || !data.salt || !data.hash) continue;
      if (await safelyCreate(prisma.admin, data, "admins")) adminIdsByEmail.set(data.email, data.id);
      else { const existing = await prisma.admin.findUnique({ where: { email: data.email }, select: { id: true } }); if (existing) adminIdsByEmail.set(data.email, existing.id); }
    }
  });
  if (await prisma.admin.count({ where: { accountRole: "MAIN_ADMIN" } }) === 0) {
    const firstAdmin = await prisma.admin.findFirst({ orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
    if (firstAdmin) await prisma.admin.update({ where: { id: firstAdmin.id }, data: { accountRole: "MAIN_ADMIN" } });
  }
  const jobIds = new Set();
  for await (const doc of source.collection("jobs").find({}, { projection: { _id: 1 } })) jobIds.add(String(doc._id));
  await batches(source.collection("jobs"), async (docs) => {
    for (const doc of docs) {
      const known = ["_id", "title", "department", "location", "employmentType", "compensation", "description", "requirements", "applicationUrl", "applicationDeadline", "status", "publishedAt", "deletedAt", "previousStatus", "createdAt", "updatedAt", "applicationsCount"];
      await safelyCreate(prisma.job, { id: idOf(doc), title: String(doc.title || ""), department: String(doc.department || ""), location: String(doc.location || ""), employmentType: String(doc.employmentType || ""), compensation: String(doc.compensation || ""), description: String(doc.description || ""), requirements: jsonValue(Array.isArray(doc.requirements) ? doc.requirements : []), applicationUrl: String(doc.applicationUrl || ""), applicationDeadline: doc.applicationDeadline ? dateOf(doc.applicationDeadline) : null, status: String(doc.status || "Draft"), publishedAt: doc.publishedAt ? dateOf(doc.publishedAt) : null, deletedAt: doc.deletedAt ? dateOf(doc.deletedAt) : null, previousStatus: doc.previousStatus || null, extra: Object.keys(without(doc, known)).length ? jsonValue(without(doc, known)) : undefined, createdAt: dateOf(doc.createdAt), updatedAt: dateOf(doc.updatedAt, dateOf(doc.createdAt)) }, "jobs");
    }
  });
  await batches(source.collection("leads"), async (docs) => {
    for (const doc of docs) {
      const fields = ["_id", "id", "legacyCode", "legacyId", "migrationKey", "name", "company", "source", "campaign", "value", "stage", "owner", "nextAction", "due", "followUpAt", "score", "ageDays", "createdAt", "updatedAt", "importedAt"];
      const extra = without(doc, fields);
      await safelyCreate(prisma.lead, { id: idOf(doc), legacyCode: doc.legacyCode || (doc.id && doc.id !== idOf(doc) ? String(doc.id) : null), legacyId: doc.legacyId || null, migrationKey: doc.migrationKey || null, name: String(doc.name || ""), company: String(doc.company || ""), source: String(doc.source || ""), campaign: String(doc.campaign || ""), value: Number(doc.value) || 0, stage: String(doc.stage || "New"), owner: String(doc.owner || "Unassigned"), nextAction: String(doc.nextAction || ""), due: String(doc.due || "None"), followUpAt: doc.followUpAt == null ? null : String(doc.followUpAt), score: Number.isFinite(Number(doc.score)) ? Math.trunc(Number(doc.score)) : 0, ageDays: Number.isFinite(Number(doc.ageDays)) ? Math.trunc(Number(doc.ageDays)) : 0, extra: Object.keys(extra).length ? jsonValue(extra) : undefined, createdAt: dateOf(doc.createdAt), updatedAt: dateOf(doc.updatedAt, dateOf(doc.createdAt)) }, "leads");
    }
  });
  await batches(source.collection("applications"), async (docs) => {
    for (const doc of docs) {
      const resume = doc.resume;
      let resumeData = resume?.data;
      if (resumeData?._bsontype === "Binary") resumeData = resumeData.value(true);
      if (resumeData && !Buffer.isBuffer(resumeData)) resumeData = Buffer.from(resumeData.buffer || resumeData);
      const legacyJobId = doc.jobId == null ? null : String(doc.jobId);
      const relatedJobId = legacyJobId && jobIds.has(legacyJobId) ? legacyJobId : null;
      if (legacyJobId && !relatedJobId) orphanApplicationLinks += 1;
      const fields = ["_id", "jobId", "jobTitle", "source", "sourceKey", "name", "email", "phone", "coverLetter", "status", "submittedAt", "responseUrl", "createdAt", "updatedAt", "resume"];
      await safelyCreate(prisma.jobApplication, { id: idOf(doc), jobId: relatedJobId, legacyJobId, jobTitle: String(doc.jobTitle || ""), source: String(doc.source || "website"), sourceKey: doc.sourceKey || null, name: String(doc.name || ""), email: String(doc.email || ""), phone: String(doc.phone || ""), coverLetter: String(doc.coverLetter || ""), status: String(doc.status || "New"), submittedAt: dateOf(doc.submittedAt), responseUrl: doc.responseUrl || null, resumeName: resume?.filename || null, resumeType: resume?.contentType || null, resumeSize: resume?.size || resumeData?.length || null, resumeData: resumeData || null, extra: Object.keys(without(doc, fields)).length ? jsonValue(without(doc, fields)) : undefined, createdAt: dateOf(doc.createdAt), updatedAt: dateOf(doc.updatedAt, dateOf(doc.createdAt)) }, "applications");
    }
  }, 25);
  await batches(source.collection("sessions"), async (docs) => {
    for (const doc of docs) {
      const embedded = doc.admin || {};
      const email = String(embedded.email || doc.adminEmail || "").toLowerCase();
      await safelyCreate(prisma.adminSession, { id: idOf(doc), adminId: adminIdsByEmail.get(email) || null, adminEmail: email, adminName: embedded.name || doc.adminName || null, tokenHash: String(doc.tokenHash || ""), createdAt: dateOf(doc.createdAt), expiresAt: dateOf(doc.expiresAt) }, "sessions");
    }
  });
  for (const [collection, model, uniqueField] of [["siteContent", prisma.websiteContent, "section"], ["siteSettings", prisma.siteSettings, "key"]]) {
    await batches(source.collection(collection), async (docs) => {
      for (const doc of docs) {
        const data = { id: idOf(doc), [uniqueField]: String(doc[uniqueField] || (uniqueField === "key" ? "public" : "")), value: jsonValue(doc.value), updatedBy: doc.updatedBy || null, createdAt: dateOf(doc.createdAt), updatedAt: dateOf(doc.updatedAt, dateOf(doc.createdAt)) };
        if (data[uniqueField]) await safelyCreate(model, data, collection);
      }
    });
  }
  await batches(source.collection("activity"), async (docs) => {
    for (const doc of docs) await safelyCreate(prisma.auditLog, { id: idOf(doc), type: String(doc.type || "legacy"), details: String(doc.details || ""), actor: String(doc.actor || "admin"), createdAt: dateOf(doc.createdAt) }, "activity");
  });

  const target = { admins: await prisma.admin.count(), sessions: await prisma.adminSession.count(), leads: await prisma.lead.count(), jobs: await prisma.job.count(), applications: await prisma.jobApplication.count(), siteContent: await prisma.websiteContent.count(), siteSettings: await prisma.siteSettings.count(), activity: await prisma.auditLog.count() };
  console.log("MongoDB → PostgreSQL migration reconciliation (MongoDB source was read only)");
  for (const name of Object.keys(inserted)) console.log(`${name}: source=${counts[name]} inserted=${inserted[name]} target=${target[name]}`);
  console.log(`Applications with missing job foreign-key target: ${orphanApplicationLinks}`);
  console.log("Duplicate/conflicting target records were skipped; compare source/inserted/target counts before switching traffic.");
} finally {
  await mongo.close().catch(() => {});
  await prisma.$disconnect().catch(() => {});
}
