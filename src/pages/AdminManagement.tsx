import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, Mail, Pencil, Plus, Search, Shield, Trash2, UserRound, Users, X } from "lucide-react";
import { api, json } from "@/lib/adminApi";
import { takePendingAdminRecord } from "@/lib/adminNavigation";

type AccountStatus = "PENDING_INVITATION" | "ACTIVE" | "DEACTIVATED" | "REVOKED";
type AdminAccount = { id: string; adminId: string; name: string; email: string; phone: string; roleTitle: string; accountRole: "MAIN_ADMIN" | "INVITED_ADMIN"; accountStatus: AccountStatus; invitationDate: string | null; lastLoginAt: string | null; lastActiveAt?: string | null; isOnline?: boolean; activeSessionCount?: number; createdAt: string; invitation: { status: string; createdAt: string; expiresAt: string; acceptedAt: string | null } | null };
type Stats = { totalAdminAccounts: number; activeAdmins: number; pendingInvitations: number; deactivatedAdmins: number; onlineAdmins: number; offlineAdmins: number; inactiveAdmins: number };
type CredentialResult = { item: AdminAccount; created: boolean; delivered: boolean; deliveryError: string };
const initialStats: Stats = { totalAdminAccounts: 0, activeAdmins: 0, pendingInvitations: 0, deactivatedAdmins: 0, onlineAdmins: 0, offlineAdmins: 0, inactiveAdmins: 0 };
const input = "w-full rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-paper)] px-3 py-2.5 text-sm text-ink outline-none focus:border-[var(--color-gold)]";
const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-gold)] px-4 py-2.5 text-sm font-semibold text-[#141207] disabled:cursor-not-allowed disabled:opacity-50";
const secondary = "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-glass-line)] px-3 py-2 text-sm font-semibold text-ink hover:border-[var(--color-gold)] disabled:opacity-50";
const danger = "inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/25 px-3 py-2 text-sm font-semibold text-red-300 transition hover:border-red-400/60 hover:bg-red-400/10 disabled:opacity-50";
const panel = "rounded-2xl border border-[var(--color-glass-line)] bg-[#080a0d] shadow-2xl shadow-black/70";
const statusLabel: Record<AccountStatus, string> = { PENDING_INVITATION: "Pending invitation", ACTIVE: "Active", DEACTIVATED: "Deactivated", REVOKED: "Revoked" };
const date = (value: string | null | undefined) => value ? new Date(value).toLocaleString() : "—";

export default function AdminManagement() {
  const [items, setItems] = useState<AdminAccount[]>([]), [stats, setStats] = useState(initialStats);
  const [page, setPage] = useState(1), [pages, setPages] = useState(1), [total, setTotal] = useState(0);
  const [search, setSearch] = useState(""), [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(""), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [addOpen, setAddOpen] = useState(false), [detail, setDetail] = useState<AdminAccount | null>(null), [inviteResult, setInviteResult] = useState<CredentialResult | null>(null);
  const [editAdmin, setEditAdmin] = useState<AdminAccount | null>(null), [editForm, setEditForm] = useState({ name: "", phone: "" });
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const statisticCards: { label: string; value: number; Icon: typeof Users }[] = [
    { label: "Total Admin Accounts", value: stats.totalAdminAccounts, Icon: Users },
    { label: "Currently Online", value: stats.onlineAdmins, Icon: Users },
    { label: "Offline", value: stats.offlineAdmins, Icon: UserRound },
    { label: "Active Admins", value: stats.activeAdmins, Icon: Shield },
    { label: "Inactive / Deactivated", value: stats.inactiveAdmins || stats.deactivatedAdmins, Icon: UserRound },
    { label: "Pending Invitations", value: stats.pendingInvitations, Icon: Mail },
  ];

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10", status });
      if (search.trim()) params.set("q", search.trim());
      const result = await api<{ items: AdminAccount[]; total: number; pages: number; stats: Stats }>(`/admin/admin-management?${params}`);
      setItems(result.items); setTotal(result.total); setPages(result.pages); setStats(result.stats);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to load Admin accounts."); }
    finally { setLoading(false); }
  }, [page, search, status]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const timer = window.setInterval(() => { void load(); }, 15000); return () => window.clearInterval(timer); }, [load]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(""), 4000); return () => window.clearTimeout(timer); }, [notice]);

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy("create"); setError(""); setNotice("");
    if (form.password !== form.confirmPassword) { setError("The passwords do not match."); setBusy(""); return; }
    if (form.password.length < 14 || !/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password) || !/\d/.test(form.password) || !/[^A-Za-z0-9]/.test(form.password)) { setError("Use at least 14 characters with uppercase, lowercase, a number, and a symbol."); setBusy(""); return; }
    try {
      const result = await api<CredentialResult>("/admin/admin-management", json("POST", form));
      setInviteResult(result); setForm({ name: "", email: "", password: "", confirmPassword: "" }); setShowCreatePassword(false); setAddOpen(false); setPage(1); await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the Admin account.");
    } finally { setBusy(""); }
  };
  const action = async (admin: AdminAccount, kind: "ACTIVE" | "DEACTIVATED") => {
    const actionKey = `${admin.id}:${kind}`; setBusy(actionKey); setError(""); setNotice("");
    try {
      await api(`/admin/admin-management/${encodeURIComponent(admin.id)}/status`, json("PATCH", { status: kind })); setNotice(kind === "ACTIVE" ? "Admin account reactivated." : "Admin account deactivated and active sessions revoked.");
      await load();
      if (detail?.id === admin.id) { const updated = await api<{ item: AdminAccount }>(`/admin/admin-management/${encodeURIComponent(admin.id)}`); setDetail(updated.item); }
    } catch (err) { setError(err instanceof Error ? err.message : "The Admin account action could not be completed."); }
    finally { setBusy(""); }
  };
  const openDetails = async (admin: AdminAccount) => {
    setBusy(`view:${admin.id}`); setError("");
    try { setDetail((await api<{ item: AdminAccount }>(`/admin/admin-management/${encodeURIComponent(admin.id)}`)).item); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load this Admin profile."); }
    finally { setBusy(""); }
  };
  const beginEdit = (admin: AdminAccount) => { setError(""); setEditAdmin(admin); setEditForm({ name: admin.name || "", phone: admin.phone || "" }); };
  const saveEdit = async (event: FormEvent) => {
    event.preventDefault(); if (!editAdmin) return;
    setBusy(`edit:${editAdmin.id}`); setError("");
    try {
      const result = await api<{ item: AdminAccount }>(`/admin/admin-management/${encodeURIComponent(editAdmin.id)}`, json("PATCH", editForm));
      if (detail?.id === editAdmin.id) setDetail({ ...detail, ...result.item });
      setEditAdmin(null); setNotice("Admin details updated successfully."); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update this Admin account."); }
    finally { setBusy(""); }
  };
  const deleteAdmin = async (admin: AdminAccount) => {
    if (!window.confirm(`Permanently delete ${admin.name || admin.adminId}? Their access and active sessions will be removed. This action cannot be undone.`)) return;
    setBusy(`delete:${admin.id}`); setError("");
    try {
      await api(`/admin/admin-management/${encodeURIComponent(admin.id)}`, json("DELETE"));
      if (detail?.id === admin.id) setDetail(null);
      setNotice(`Admin account ${admin.adminId} deleted successfully.`); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not delete this Admin account."); }
    finally { setBusy(""); }
  };
  useEffect(() => {
    const target = takePendingAdminRecord("admin");
    if (!target) return;
    void api<{ item: AdminAccount }>(`/admin/admin-management/${encodeURIComponent(target)}`).then(data => setDetail(data.item)).catch(err => setError(err instanceof Error ? err.message : "Unable to load this Admin profile."));
  }, []);
  useEffect(() => {
    const openRecord = (event: Event) => {
      const record = (event as CustomEvent<{ type: string; id: string }>).detail;
      if (record?.type !== "admin" || !record.id) return; takePendingAdminRecord("admin");
      void api<{ item: AdminAccount }>(`/admin/admin-management/${encodeURIComponent(record.id)}`).then(data => setDetail(data.item)).catch(err => setError(err instanceof Error ? err.message : "Unable to load this Admin profile."));
    };
    window.addEventListener("admin:open-record", openRecord);
    return () => window.removeEventListener("admin:open-record", openRecord);
  }, []);
  const regenerateCredentials = async () => {
    if (!inviteResult) return;
    setBusy(`popup:${inviteResult.item.id}`); setError("");
    try {
      const result = await api<{ delivered: boolean; deliveryError: string }>(`/admin/admin-management/${encodeURIComponent(inviteResult.item.id)}/credentials/regenerate`, json("POST"));
      setInviteResult({ ...inviteResult, ...result });
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to generate and send temporary credentials."); }
    finally { setBusy(""); }
  };
  const regenerateCredentialsForAdmin = async (admin: AdminAccount) => {
    if (!window.confirm(`Generate a new temporary password and email it to ${admin.email}? Their existing password will stop working and active sessions will be signed out.`)) return;
    setBusy(`credentials:${admin.id}`); setError(""); setNotice("");
    try {
      const result = await api<{ delivered: boolean; deliveryError: string }>(`/admin/admin-management/${encodeURIComponent(admin.id)}/credentials/regenerate`, json("POST"));
      setNotice(result.delivered ? `New temporary credentials were sent to ${admin.email}.` : result.deliveryError || `A new temporary password was set, but its email was not delivered to ${admin.email}.`);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not regenerate Admin credentials."); }
    finally { setBusy(""); }
  };

  return <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-[1440px] px-0 py-3 text-ink sm:py-4 lg:py-5">
    <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-glass-line)] pb-5 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--color-gold)]">Access and accounts</p><p className="mt-1 text-sm text-muted">Create and manage authorized Admin accounts.</p></div><button className={primary} onClick={() => { setError(""); setAddOpen(true); }}><Plus size={17}/> Add Admin</button></header>
    {error && <div role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}{notice && <div role="status" aria-live="polite" className="fixed left-4 right-4 top-20 z-[180] mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-emerald-400/30 bg-[#07150f] px-4 py-3.5 text-sm font-medium text-emerald-200 shadow-2xl shadow-black/60 sm:left-auto sm:right-6"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><Check size={17}/></span><span className="min-w-0 flex-1">{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss message" className="rounded-lg p-1.5 text-emerald-200/70 transition hover:bg-white/10 hover:text-white"><X size={16}/></button><span aria-hidden="true" className="absolute inset-x-4 bottom-0 h-0.5 origin-left rounded-full bg-emerald-300/80" style={{ animation: "admin-toast-life 4s linear forwards" }}/></div>}
    <section aria-label="Admin account statistics" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{statisticCards.map(({ label, value, Icon }) => <article key={label} className={`${panel} p-4 sm:p-5`}><div className="flex items-center justify-between gap-2"><span className="text-sm text-muted">{label}</span><Icon size={18} className="text-[var(--color-gold)]"/></div><p className="mt-3 text-2xl font-bold text-ink">{value}</p></article>)}</section>
    <section className={`${panel} mt-5 overflow-hidden`}><div className="flex flex-col gap-3 border-b border-[var(--color-glass-line)] p-4 sm:flex-row sm:items-center sm:justify-between"><h2 className="text-lg font-semibold text-ink">Admin Accounts <span className="ml-1 text-sm font-normal text-muted">({total})</span></h2><div className="flex flex-col gap-2 sm:flex-row"><label className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/><input className={`${input} pl-9 sm:w-64`} value={search} placeholder="Search Admin accounts" onChange={e => { setSearch(e.target.value); setPage(1); }}/></label><select className={`${input} sm:w-48`} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by account status"><option value="All">All statuses</option><option value="PENDING_INVITATION">Pending invitation</option><option value="ACTIVE">Active</option><option value="DEACTIVATED">Deactivated</option><option value="REVOKED">Revoked</option></select></div></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1320px] border-collapse text-left text-sm"><thead className="bg-black/25 text-xs uppercase tracking-wide text-muted"><tr>{["Full Name", "Admin ID", "Email Address", "Mobile Number", "Role", "Account Status", "Invitation Date", "Presence", "Last Active", "Sessions", "Actions"].map(label => <th key={label} className="px-4 py-3 font-semibold">{label}</th>)}</tr></thead><tbody className="divide-y divide-[var(--color-glass-line)]">{items.map(admin => <tr key={admin.id} className="align-middle hover:bg-white/[.02]"><td className="px-4 py-3 font-medium text-ink">{admin.name || "—"}</td><td className="px-4 py-3 font-mono text-xs text-muted">{admin.adminId}</td><td className="px-4 py-3 text-muted">{admin.email}</td><td className="px-4 py-3 text-muted">{admin.phone || "—"}</td><td className="px-4 py-3 text-muted">{admin.accountRole === "MAIN_ADMIN" ? "Main Admin" : admin.roleTitle}</td><td className="px-4 py-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${admin.accountStatus === "ACTIVE" ? "bg-emerald-500/10 text-emerald-300" : admin.accountStatus === "PENDING_INVITATION" ? "bg-amber-500/10 text-amber-300" : "bg-slate-500/15 text-muted"}`}>{statusLabel[admin.accountStatus]}</span></td><td className="px-4 py-3 whitespace-nowrap text-muted">{date(admin.invitationDate)}</td><td className="px-4 py-3 whitespace-nowrap text-muted">{admin.isOnline ? "Online" : "Offline"}</td><td className="px-4 py-3 whitespace-nowrap text-muted">{date(admin.lastActiveAt)}</td><td className="px-4 py-3 text-muted">{admin.activeSessionCount || 0}</td><td className="px-4 py-3"><div className="flex gap-2"><button className={`${secondary} min-h-10 min-w-[82px] shrink-0 whitespace-nowrap`} title="View Details" aria-label={`View details for ${admin.adminId}`} disabled={busy === `view:${admin.id}`} onClick={() => void openDetails(admin)}><Eye size={15}/><span>View</span></button>{admin.accountRole === "INVITED_ADMIN" && admin.accountStatus !== "REVOKED" && <><button className={`${secondary} shrink-0 whitespace-nowrap`} disabled={Boolean(busy)} onClick={() => beginEdit(admin)}><Pencil size={14}/><span>Edit</span></button><button className={`${danger} shrink-0 whitespace-nowrap`} disabled={Boolean(busy)} onClick={() => void deleteAdmin(admin)}><Trash2 size={14}/><span>Delete</span></button></>}{admin.accountRole === "INVITED_ADMIN" && admin.accountStatus === "ACTIVE" && <button className={`${secondary} shrink-0 whitespace-nowrap`} disabled={Boolean(busy)} onClick={() => void regenerateCredentialsForAdmin(admin)}><Mail size={14}/>Credentials</button>}{admin.accountRole === "INVITED_ADMIN" && admin.accountStatus === "ACTIVE" && <button className={`${secondary} shrink-0 whitespace-nowrap`} disabled={Boolean(busy)} onClick={() => { if (window.confirm(`Deactivate ${admin.adminId}? Their active sessions will be revoked.`)) void action(admin, "DEACTIVATED"); }}>Deactivate Admin</button>}{admin.accountRole === "INVITED_ADMIN" && admin.accountStatus === "DEACTIVATED" && <button className={`${secondary} shrink-0 whitespace-nowrap`} disabled={Boolean(busy)} onClick={() => void action(admin, "ACTIVE")}>Reactivate Admin</button>}</div></td></tr>)}</tbody></table></div>
      {loading && <p className="p-6 text-center text-sm text-muted">Loading Admin accounts…</p>}{!loading && !items.length && <div className="p-10 text-center"><Users className="mx-auto text-[var(--color-gold)]"/><h3 className="mt-3 font-semibold">No Admin accounts found</h3><p className="mt-1 text-sm text-muted">Try changing the search or status filter.</p></div>}
      <footer className="flex flex-col gap-3 border-t border-[var(--color-glass-line)] p-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"><span>Page {page} of {pages} · {total} account{total === 1 ? "" : "s"}</span><div className="flex gap-2"><button className={secondary} disabled={page <= 1 || loading} onClick={() => setPage(n => Math.max(1, n - 1))}>Previous</button><button className={secondary} disabled={page >= pages || loading} onClick={() => setPage(n => Math.min(pages, n + 1))}>Next</button></div></footer>
    </section>
    {addOpen && <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/95 p-3 backdrop-blur-md sm:p-6" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setAddOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="add-admin-title" className={`${panel} !bg-[#050607] my-auto w-full max-w-2xl p-5 shadow-2xl shadow-black/90 sm:p-7`}>
        <header className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--color-gold)]">Admin accounts</p><h2 id="add-admin-title" className="mt-1 text-xl font-bold text-ink sm:text-2xl">Create Invited Admin</h2><p className="mt-1 max-w-lg text-sm text-muted">Create an active account and send its temporary login credentials securely by email.</p></div><button type="button" className={`${secondary} shrink-0`} aria-label="Close dialog" disabled={Boolean(busy)} onClick={() => setAddOpen(false)}><X size={17}/></button></header>
        {error && <div role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <label className="grid min-w-0 gap-1.5 text-sm text-muted">Full Name<input className={input} required maxLength={160} autoComplete="name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })}/></label>
          <label className="grid min-w-0 gap-1.5 text-sm text-muted">Email Address<input className={input} required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })}/></label>
          <label className="grid min-w-0 gap-1.5 text-sm text-muted">Password<span className="relative block"><input className={`${input} pr-12`} required type={showCreatePassword ? "text" : "password"} autoComplete="new-password" minLength={14} maxLength={256} value={form.password} onChange={event => setForm({ ...form, password: event.target.value })}/><button type="button" className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted hover:text-ink" aria-label={showCreatePassword ? "Hide passwords" : "Show passwords"} onClick={() => setShowCreatePassword(value => !value)}>{showCreatePassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span><span className="text-xs">At least 14 characters with uppercase, lowercase, a number, and a symbol.</span></label>
          <label className="grid min-w-0 gap-1.5 text-sm text-muted">Confirm Password<input className={input} required type={showCreatePassword ? "text" : "password"} autoComplete="new-password" minLength={14} maxLength={256} value={form.confirmPassword} onChange={event => setForm({ ...form, confirmPassword: event.target.value })}/></label>
          <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-glass-line)] pt-4 sm:col-span-2 sm:flex-row sm:justify-end"><button type="button" className={secondary} disabled={Boolean(busy)} onClick={() => setAddOpen(false)}>Cancel</button><button className={primary} disabled={Boolean(busy)}><Mail size={16}/>{busy === "create" ? "Creating Admin…" : "Create Admin & Send Login Credentials"}</button></div>
        </form>
      </section>
    </div>}
    {editAdmin && <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-6" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setEditAdmin(null); }}><section role="dialog" aria-modal="true" aria-labelledby="edit-admin-title" className={`${panel} my-auto w-full max-w-lg p-5 shadow-2xl shadow-black/70 sm:p-7`}><header className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--color-gold)]">Admin accounts</p><h2 id="edit-admin-title" className="mt-1 text-xl font-bold text-ink">Edit Admin</h2><p className="mt-1 text-sm text-muted">Update this invited Admin’s contact details.</p></div><button type="button" className={`${secondary} shrink-0`} aria-label="Close edit dialog" disabled={Boolean(busy)} onClick={() => setEditAdmin(null)}><X size={17}/></button></header><div className="mt-4 rounded-xl border border-[var(--color-glass-line)] bg-black/25 p-3 text-sm"><p className="text-xs text-muted">Admin ID</p><p className="mt-1 break-all font-mono text-[var(--color-gold)]">{editAdmin.adminId}</p><p className="mt-3 text-xs text-muted">Email address</p><p className="mt-1 break-all text-ink">{editAdmin.email}</p></div>{error && <div role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}<form className="mt-4 grid gap-4" onSubmit={saveEdit}><label className="grid gap-1.5 text-sm text-muted">Full name<input className={input} value={editForm.name} onChange={event => setEditForm({ ...editForm, name: event.target.value })} required maxLength={160} autoComplete="name"/></label><label className="grid gap-1.5 text-sm text-muted">Mobile number<input className={input} value={editForm.phone} onChange={event => setEditForm({ ...editForm, phone: event.target.value })} type="tel" inputMode="tel" maxLength={24} autoComplete="tel"/></label><div className="mt-1 flex flex-col-reverse gap-2 border-t border-[var(--color-glass-line)] pt-4 sm:flex-row sm:justify-end"><button type="button" className={secondary} disabled={Boolean(busy)} onClick={() => setEditAdmin(null)}>Cancel</button><button type="submit" className={primary} disabled={Boolean(busy)}><Pencil size={15}/>{busy === `edit:${editAdmin.id}` ? "Saving…" : "Save changes"}</button></div></form></section></div>}
    {inviteResult && <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/95 p-3 backdrop-blur-md sm:p-6" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setInviteResult(null); }}><section role="dialog" aria-modal="true" aria-labelledby="credentials-result-title" className={`${panel} !bg-[#050607] my-auto w-full max-w-lg p-5 shadow-2xl shadow-black/90 sm:p-7`}><header className="flex items-start justify-between gap-4"><div><div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"><Mail size={20}/></div><h2 id="credentials-result-title" className="text-xl font-bold text-ink sm:text-2xl">Admin account created</h2><p className="mt-1 text-sm text-muted">{inviteResult.item.name} <span className="break-all">({inviteResult.item.email})</span></p></div><button type="button" className={`${secondary} shrink-0`} aria-label="Close dialog" onClick={() => setInviteResult(null)}><X size={17}/></button></header><div className="mt-5 rounded-xl border border-[var(--color-glass-line)] bg-black/30 p-4"><p className="text-xs uppercase tracking-wider text-muted">Account status</p><p className="mt-1 text-sm font-semibold text-emerald-300">Active Invited Admin</p><p className={`mt-3 text-sm ${inviteResult.delivered ? "text-emerald-300" : "text-amber-300"}`}>{inviteResult.delivered ? "Login credentials email was sent successfully." : inviteResult.deliveryError || "Account was created, but credentials email was not delivered."}</p></div><p className="mt-4 text-sm leading-6 text-muted">The temporary password is never shown or saved by the Admin Management page. The new Admin can change it anytime from Profile → Security.</p>{!inviteResult.delivered && <button type="button" className={`${primary} mt-5 w-full`} disabled={Boolean(busy)} onClick={() => void regenerateCredentials()}><Mail size={16}/>{busy.startsWith("popup:") ? "Generating and sending…" : "Generate & Send New Temporary Password"}</button>}{error && <div role="alert" className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}<div className="mt-5 flex justify-end border-t border-[var(--color-glass-line)] pt-4"><button type="button" className={secondary} onClick={() => setInviteResult(null)}>Done</button></div></section></div>}
    {detail && <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-6" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setDetail(null); }}><section role="dialog" aria-modal="true" aria-labelledby="admin-detail-title" className={`${panel} my-auto w-full max-w-xl p-5 sm:p-7`}><header className="flex justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[var(--color-gold)]">Admin profile</p><h2 id="admin-detail-title" className="mt-1 break-words text-xl font-bold">{detail.name}</h2></div><button className={secondary} aria-label="Close details" onClick={() => setDetail(null)}><X size={17}/></button></header><dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">{[["Admin ID", detail.adminId], ["Email Address", detail.email], ["Mobile Number", detail.phone || "—"], ["Role", detail.accountRole === "MAIN_ADMIN" ? "Main Admin" : detail.roleTitle], ["Account Status", statusLabel[detail.accountStatus]], ["Invitation Status", detail.invitation?.status || "—"], ["Invitation Date", date(detail.invitationDate)], ["Invitation Expires", date(detail.invitation?.expiresAt)], ["Accepted Invitation", date(detail.invitation?.acceptedAt)], ["Last Login", date(detail.lastLoginAt)]].map(([label, value]) => <div key={label} className="rounded-xl border border-[var(--color-glass-line)] p-3"><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 break-words font-medium text-ink">{value}</dd></div>)}</dl><div className="mt-5 flex flex-wrap justify-end gap-2">{detail.accountRole === "INVITED_ADMIN" && detail.accountStatus !== "REVOKED" && <><button className={secondary} disabled={Boolean(busy)} onClick={() => { beginEdit(detail); setDetail(null); }}><Pencil size={14}/> Edit Admin</button><button className={danger} disabled={Boolean(busy)} onClick={() => void deleteAdmin(detail)}><Trash2 size={14}/> Delete Admin</button></>}{detail.accountRole === "INVITED_ADMIN" && detail.accountStatus === "ACTIVE" && <button className={secondary} disabled={Boolean(busy)} onClick={() => void regenerateCredentialsForAdmin(detail)}><Mail size={14}/>Regenerate & Email Credentials</button>}{detail.accountRole === "INVITED_ADMIN" && detail.accountStatus === "ACTIVE" && <button className={secondary} disabled={Boolean(busy)} onClick={() => void action(detail, "DEACTIVATED")}>Deactivate Admin</button>}{detail.accountRole === "INVITED_ADMIN" && detail.accountStatus === "DEACTIVATED" && <button className={primary} disabled={Boolean(busy)} onClick={() => void action(detail, "ACTIVE")}>Reactivate Admin</button>}</div></section></div>}
  </main>;
}



