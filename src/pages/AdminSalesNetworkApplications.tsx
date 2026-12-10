import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowDownToLine, ChevronLeft, ChevronRight, Eye, LoaderCircle, RefreshCw, Save, Search, X } from "lucide-react";
import { api, download, json } from "@/lib/adminApi";
import { takePendingAdminRecord } from "@/lib/adminNavigation";

const card = "rounded-2xl border border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-surface)_70%,transparent)] p-4 sm:p-5";
const field = "min-h-10 w-full rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-paper)] px-3 py-2 text-sm text-ink outline-none focus:border-[var(--color-gold)]";
const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-gold)] px-4 py-2 text-sm font-semibold text-[#141207] disabled:cursor-not-allowed disabled:opacity-50";
const statuses = ["NEW", "UNDER_REVIEW", "APPROVED", "REJECTED"] as const;
type ApplicationStatus = typeof statuses[number];
type NetworkApplication = {
  id: string; reference: string; fullName: string; email: string; phone: string; city: string; state: string;
  currentOccupation: string; experienceType: string; totalSalesExperience: string; currentCompany?: string | null;
  highestEducation: string; previousExperience?: string | null; preferredWorkType: string; productCategories: string[];
  salesSkills: string; communicationSkills: string; linkedinUrl?: string | null; portfolioUrl?: string | null;
  additionalInformation?: string | null; status: ApplicationStatus; internalNotes: string; submittedAt: string; updatedAt: string;
  statusHistory?: { id: string; previousStatus?: string | null; newStatus: string; changedBy: string; createdAt: string }[];
};
type ListResponse = {
  items: NetworkApplication[]; total: number; page: number; limit: number; pages: number;
  stats: Record<ApplicationStatus, number>; cityOptions: string[]; stateOptions: string[];
};
const statusLabel: Record<ApplicationStatus, string> = { NEW: "New", UNDER_REVIEW: "Under review", APPROVED: "Approved", REJECTED: "Rejected" };

function Info({ label, children }: { label: string; children?: ReactNode }) {
  return <div className="min-w-0"><dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt><dd className="mt-1 break-words whitespace-pre-wrap text-sm leading-relaxed text-ink">{children || "—"}</dd></div>;
}

export default function AdminSalesNetworkApplications() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [experience, setExperience] = useState("");
  const [workType, setWorkType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<NetworkApplication | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);

  const params = useMemo(() => {
    const values = new URLSearchParams({ page: String(page), limit: "10", sort });
    if (query.trim()) values.set("q", query.trim());
    if (status !== "All") values.set("status", status);
    if (city) values.set("city", city);
    if (state) values.set("state", state);
    if (experience) values.set("experienceType", experience);
    if (workType) values.set("preferredWorkType", workType);
    if (from) values.set("from", from);
    if (to) values.set("to", to);
    return values.toString();
  }, [page, query, status, city, state, experience, workType, from, to, sort]);

  const load = useCallback(async (signal: AbortSignal) => {
    setLoading(true); setError("");
    try { const data = await api<ListResponse>(`/admin/sales-network-applications?${params}`, { signal }); if (!signal.aborted) setResult(data); }
    catch (err) { if (!signal.aborted) setError(err instanceof Error ? err.message : "Could not load Sales Network applications."); }
    finally { if (!signal.aborted) setLoading(false); }
  }, [params]);

  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load, attempt]);
  useEffect(() => { setPage(1); }, [query, status, city, state, experience, workType, from, to, sort]);

  const openApplication = async (id: string) => {
    setSelected(null); setDetailLoading(true); setNotice("");
    try { const data = await api<{ item: NetworkApplication }>(`/admin/sales-network-applications/${encodeURIComponent(id)}`); setSelected(data.item); setNotes(data.item.internalNotes || ""); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not load this application."); }
    finally { setDetailLoading(false); }
  };

  useEffect(() => {
    const targetId = takePendingAdminRecord("sales_network_application");
    if (targetId) void openApplication(targetId);
  }, []);
  useEffect(() => {
    const openRecord = (event: Event) => { const detail = (event as CustomEvent<{ type: string; id: string }>).detail; if (detail?.type === "sales_network_application") { takePendingAdminRecord("sales_network_application"); void openApplication(detail.id); } };
    window.addEventListener("admin:open-record", openRecord);
    return () => window.removeEventListener("admin:open-record", openRecord);
  }, []);

  const updateApplication = async (updates: { status?: ApplicationStatus; internalNotes?: string }) => {
    if (!selected || saving) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const { item } = await api<{ item: NetworkApplication }>(`/admin/sales-network-applications/${encodeURIComponent(selected.id)}`, json("PATCH", updates));
      setSelected(item); setNotes(item.internalNotes || ""); setNotice(updates.status ? `Application marked ${statusLabel[item.status].toLowerCase()}.` : "Internal notes saved.");
      const controller = new AbortController(); await load(controller.signal);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save this application."); }
    finally { setSaving(false); }
  };

  const exportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try { const exportParams = new URLSearchParams(params); exportParams.delete("page"); exportParams.delete("limit"); await download(`/admin/sales-network-applications/export.csv?${exportParams}`, "sales-network-applications.csv"); setError(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not export applications."); }
    finally { setExporting(false); }
  };

  const updateFilter = (setter: (value: string) => void) => (value: string) => { setter(value); setPage(1); };

  return <section className="mt-2 space-y-5 sm:mt-3" aria-labelledby="sales-network-admin-title">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-gold)]">Recruiting</p><h2 id="sales-network-admin-title" className="sr-only">Sales Network Applications</h2><p className="mt-1 text-sm text-muted">Review candidate submissions, update status, and keep private internal notes.</p></div>
      <button type="button" className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-[var(--color-glass-line)] px-4 py-2 text-sm font-semibold text-ink hover:border-[var(--color-blue)] sm:self-auto" onClick={() => setAttempt((value) => value + 1)}><RefreshCw className="h-4 w-4" aria-hidden />Refresh</button>
    </div>
    {error ? <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"><span>{error}</span><button type="button" className="underline" onClick={() => setAttempt((value) => value + 1)}>Retry</button></div> : null}
    {notice ? <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">{notice}</p> : null}

    <div className="grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-5">
      {[
        { label: "Total applications", value: statuses.reduce((sum, current) => sum + (result?.stats[current] || 0), 0) },
        { label: "New applications", value: result?.stats.NEW || 0 },
        { label: "Under review", value: result?.stats.UNDER_REVIEW || 0 },
        { label: "Approved", value: result?.stats.APPROVED || 0 },
        { label: "Rejected", value: result?.stats.REJECTED || 0 },
      ].map(({ label, value }) => <article key={label} className={card}><p className="text-xs font-medium text-muted">{label}</p><p className="mt-2 font-display text-2xl font-bold text-ink">{loading ? "—" : value}</p></article>)}
    </div>

    <div className={`${card} min-w-0 space-y-3`}>
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="relative sm:col-span-2 xl:col-span-2"><span className="sr-only">Search by reference, name, email, or phone</span><Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden /><input className={`${field} pl-9`} placeholder="Search reference, name, email, or phone" value={query} onChange={(event) => updateFilter(setQuery)(event.target.value)} /></label>
        <select className={field} value={status} onChange={(event) => updateFilter(setStatus)(event.target.value)} aria-label="Filter by status"><option value="All">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{statusLabel[value]}</option>)}</select>
        <select className={field} value={city} onChange={(event) => updateFilter(setCity)(event.target.value)} aria-label="Filter by city"><option value="">All cities</option>{(result?.cityOptions || []).map((value) => <option key={value}>{value}</option>)}</select>
        <select className={field} value={state} onChange={(event) => updateFilter(setState)(event.target.value)} aria-label="Filter by state"><option value="">All states</option>{(result?.stateOptions || []).map((value) => <option key={value}>{value}</option>)}</select>
        <select className={field} value={experience} onChange={(event) => updateFilter(setExperience)(event.target.value)} aria-label="Filter by experience"><option value="">All experience</option><option>Fresher</option><option>Experienced</option></select>
        <select className={field} value={workType} onChange={(event) => updateFilter(setWorkType)(event.target.value)} aria-label="Filter by preferred work type"><option value="">All work types</option><option>Full-time</option><option>Part-time</option><option>Freelance</option></select>
        <label className="grid gap-1 text-xs text-muted">Applied from<input className={field} type="date" value={from} onChange={(event) => updateFilter(setFrom)(event.target.value)} /></label>
        <label className="grid gap-1 text-xs text-muted">Applied to<input className={field} type="date" value={to} onChange={(event) => updateFilter(setTo)(event.target.value)} /></label>
        <select className={field} value={sort} onChange={(event) => updateFilter(setSort)(event.target.value)} aria-label="Sort by date"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-glass-line)] pt-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-muted">{result?.total ?? 0} matching records · exports every result matching the selected filters, across all pages.</p><button type="button" disabled={exporting} aria-label="Export all filtered applications as CSV" title="Download all applications matching the selected filters" className={`${button} w-full sm:w-auto`} onClick={() => void exportCsv()}><ArrowDownToLine className="h-4 w-4" aria-hidden />{exporting ? "Preparing CSV…" : "Export filtered CSV"}</button></div>
    </div>

    <div className={`${card} max-w-full overflow-hidden p-0`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
          <thead className="border-b border-[var(--color-glass-line)] bg-[var(--color-paper)] text-xs uppercase tracking-wide text-muted"><tr>{["Reference ID", "Candidate", "Email", "Phone", "City", "Experience", "Work type", "Applied", "Status", ""].map((label) => <th key={label || "action"} className="px-4 py-3 font-semibold">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-[var(--color-glass-line)]">
            {!loading ? result?.items.map((item) => <tr key={item.id} className="align-middle hover:bg-[color-mix(in_oklab,var(--color-blue)_5%,transparent)]">
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[var(--color-gold)]">{item.reference}</td><td className="max-w-48 px-4 py-3 font-semibold text-ink">{item.fullName}</td><td className="px-4 py-3 text-muted">{item.email}</td><td className="whitespace-nowrap px-4 py-3 text-muted">{item.phone}</td><td className="px-4 py-3 text-muted">{item.city}, {item.state}</td><td className="px-4 py-3 text-muted">{item.experienceType}</td><td className="px-4 py-3 text-muted">{item.preferredWorkType}</td><td className="whitespace-nowrap px-4 py-3 text-muted">{new Date(item.submittedAt).toLocaleDateString()}</td><td className="px-4 py-3"><span className="rounded-full border border-[var(--color-glass-line)] px-2.5 py-1 text-xs font-semibold text-ink">{statusLabel[item.status]}</span></td><td className="px-4 py-3"><button type="button" onClick={() => void openApplication(item.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--color-glass-line)] px-3 text-xs font-semibold text-ink hover:border-[var(--color-blue)]"><Eye className="h-3.5 w-3.5" aria-hidden />Details</button></td>
            </tr>) : null}
            {!loading && !error && !result?.items.length ? <tr><td className="px-4 py-10 text-center text-sm text-muted" colSpan={10}>No applications match these filters.</td></tr> : null}
            {loading ? <tr><td className="px-4 py-10 text-center text-sm text-muted" colSpan={10}><span className="inline-flex items-center gap-2"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />Loading applications…</span></td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted"><span>{result?.total ?? 0} application{result?.total === 1 ? "" : "s"} · Page {page} of {result?.pages || 1}</span><div className="flex gap-2"><button type="button" className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--color-glass-line)] px-3 text-ink disabled:opacity-40" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft className="h-4 w-4" aria-hidden />Previous</button><button type="button" className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--color-glass-line)] px-3 text-ink disabled:opacity-40" disabled={page >= (result?.pages || 1) || loading} onClick={() => setPage((value) => value + 1)}>Next<ChevronRight className="h-4 w-4" aria-hidden /></button></div></div>

    {detailLoading ? <div role="status" className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4 text-ink"><div className={`${card} flex items-center gap-3`}><LoaderCircle className="h-5 w-5 animate-spin text-[var(--color-gold)]" aria-hidden />Loading candidate details…</div></div> : null}
    {selected ? <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#020304]/95 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="network-candidate-title" className={`${card} my-auto w-full max-w-4xl !border-[var(--color-glass-line)] !bg-[#090c10] p-4 shadow-2xl sm:p-6`}>
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-glass-line)] pb-4"><div className="min-w-0"><p className="font-mono text-xs font-semibold text-[var(--color-gold)]">{selected.reference}</p><h2 id="network-candidate-title" className="mt-1 break-words font-display text-xl font-bold text-[var(--color-blue)]">{selected.fullName}</h2><p className="mt-1 text-sm text-muted">Submitted {new Date(selected.submittedAt).toLocaleString()}</p></div><button type="button" onClick={() => setSelected(null)} aria-label="Close candidate details" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--color-glass-line)] text-muted hover:text-ink"><X className="h-4 w-4" aria-hidden /></button></div>
        <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Email">{selected.email}</Info><Info label="Phone">{selected.phone}</Info><Info label="City / State">{selected.city}, {selected.state}</Info>
          <Info label="Current occupation">{selected.currentOccupation}</Info><Info label="Experience">{selected.experienceType} · {selected.totalSalesExperience}</Info><Info label="Current company">{selected.currentCompany}</Info>
          <Info label="Highest education">{selected.highestEducation}</Info><Info label="Previous work experience">{selected.previousExperience}</Info><Info label="Preferred work type">{selected.preferredWorkType}</Info>
          <Info label="Product categories">{selected.productCategories.join(", ")}</Info><Info label="Sales experience and skills">{selected.salesSkills}</Info><Info label="Communication skills">{selected.communicationSkills}</Info>
          <Info label="LinkedIn"><SafeLink href={selected.linkedinUrl} /></Info><Info label="Portfolio"><SafeLink href={selected.portfolioUrl} /></Info><Info label="Additional information">{selected.additionalInformation}</Info>
        </div>
        <div className="mt-6 grid gap-5 border-t border-[var(--color-glass-line)] pt-5 lg:grid-cols-2">
          <div><label htmlFor="internal-notes" className="text-sm font-semibold text-ink">Internal admin notes <span className="text-xs font-normal text-muted">(private)</span></label><textarea id="internal-notes" className={`${field} mt-2 min-h-28 resize-y`} maxLength={10000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add private review notes…" /><button type="button" disabled={saving || notes === selected.internalNotes} onClick={() => void updateApplication({ internalNotes: notes })} className={`${button} mt-2`}><Save className="h-4 w-4" aria-hidden />{saving ? "Saving…" : "Save notes"}</button></div>
          <div><label htmlFor="application-status" className="text-sm font-semibold text-ink">Application status</label><select id="application-status" className={`${field} mt-2`} value={selected.status} onChange={(event) => void updateApplication({ status: event.target.value as ApplicationStatus })} disabled={saving}>{statuses.map((value) => <option key={value} value={value}>{statusLabel[value]}</option>)}</select><h3 className="mt-5 text-sm font-semibold text-ink">Status history</h3><ol className="mt-2 max-h-44 space-y-2 overflow-y-auto text-xs text-muted">{selected.statusHistory?.map((entry) => <li key={entry.id} className="rounded-lg border border-[var(--color-glass-line)] p-2"><span className="font-semibold text-ink">{entry.previousStatus ? `${statusLabel[entry.previousStatus as ApplicationStatus] || entry.previousStatus} → ` : ""}{statusLabel[entry.newStatus as ApplicationStatus] || entry.newStatus}</span><span className="block mt-1">{entry.changedBy} · {new Date(entry.createdAt).toLocaleString()}</span></li>)}</ol></div>
        </div>
      </section>
    </div> : null}
  </section>;
}

function SafeLink({ href }: { href?: string | null }) {
  if (!href) return <>—</>;
  try { const url = new URL(href); if (url.protocol !== "https:") return <>—</>; return <a className="break-all text-[var(--color-blue)] underline" href={url.toString()} target="_blank" rel="noopener noreferrer">{href}</a>; }
  catch { return <>—</>; }
}
