export type AdminRecordType = "job_application" | "sales_network_application" | "admin" | "lead";

type PendingAdminRecord = { type: AdminRecordType; id: string };
const PENDING_ADMIN_RECORD_KEY = "vorldx-admin-open-record";

export function storePendingAdminRecord(record: PendingAdminRecord) {
  try { window.sessionStorage.setItem(PENDING_ADMIN_RECORD_KEY, JSON.stringify(record)); } catch { /* Session storage may be unavailable. */ }
}

export function peekPendingAdminRecord(type: AdminRecordType): string | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_ADMIN_RECORD_KEY);
    if (!raw) return null;
    const record = JSON.parse(raw) as PendingAdminRecord;
    if (record.type !== type) return null;
    return typeof record.id === "string" ? record.id : null;
  } catch {
    return null;
  }
}

export function takePendingAdminRecord(type: AdminRecordType): string | null {
  const id = peekPendingAdminRecord(type);
  if (id) {
    try { window.sessionStorage.removeItem(PENDING_ADMIN_RECORD_KEY); } catch { /* Session storage may be unavailable. */ }
  }
  return id;
}
