export const API_BASE = import.meta.env.VITE_API_URL || "";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}/api${path}`, { ...options, credentials: "include", headers: { "Content-Type": "application/json", ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, data.error || `Request failed (${response.status}).`);
  return data as T;
}

export async function csrfToken() {
  const { csrfToken: token } = await request<{ csrfToken: string }>("/auth/csrf");
  return token;
}

export async function api<T>(path: string, options: RequestInit = {}) {
  const method = (options.method || "GET").toUpperCase();
  const token = ["GET", "HEAD", "OPTIONS"].includes(method) ? undefined : await csrfToken();
  return request<T>(path, { ...options, headers: { ...(token ? { "X-CSRF-Token": token } : {}), ...options.headers } });
}

export async function download(path: string, filename: string) {
  const response = await fetch(`${API_BASE}/api${path}`, { credentials: "include" });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(response.status, data.error || `Download failed (${response.status}).`);
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const json = (method: string, body?: unknown): RequestInit => ({ method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
