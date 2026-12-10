import { useState, useMemo, useEffect, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  RotateCcw,
  SlidersHorizontal,
  X,
  CheckCircle2,
  DollarSign,
  Users,
  Target,
  Eye,
  EyeOff,
  User,
  KeyRound,
  Globe,
  Settings,
  Sparkles,
  Save,
  Check,
  ExternalLink,
  Milestone,
  CheckSquare,
  Activity,
} from "lucide-react";
import { Badge, Button, Card, Container } from "@/components/ui";
import { useSeo } from "@/lib/seo";
import { readLegacyLeadBackup, useRealtimeLeads } from "@/lib/leadsStore";
import { DEFAULT_SITE_SETTINGS, useSiteSettings } from "@/lib/siteSettingsStore";
import {
  useTeamOpportunities,
  useUspItems,
  useStrategySteps,
  useHowWeWorkSteps,
  useMonitoringItems,
} from "@/lib/siteContentStore";
import { inr, type Lead } from "@/data/sample";
import { cn } from "@/utils/cn";
import { API_BASE, api, json } from "@/lib/adminApi";
import AdminWorkspace, { AdminSection } from "@/pages/AdminWorkspace";
import AdminSalesNetworkApplications from "@/pages/AdminSalesNetworkApplications";
import AdminManagement from "@/pages/AdminManagement";
import type { AdminTab } from "@/pages/AdminWorkspace";
import { AdminNotificationPage } from "@/pages/AdminNotificationCenter";
import AdminSystemSettings from "@/pages/AdminSystemSettings";
import AdminDemoOnboardingRequests from "@/pages/AdminDemoOnboardingRequests";

const STAGES: Lead["stage"][] = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
const SOURCES: Lead["source"][] = ["Organic search", "Paid search", "Referral", "Marketplace", "Event"];
const DUES: Lead["due"][] = ["Overdue", "Today", "Tomorrow", "This week", "Later", "None"];
const ADMIN_TAB_PATHS: Record<AdminTab, string> = {
  dashboard: "dashboard", crud: "leads", jobs: "jobs", applications: "applications",
  "sales-network-applications": "sales-network-applications", "admin-management": "admin-management",
  "demo-onboarding-requests": "demo-onboarding-requests",
  notifications: "notifications", "site-editor": "website-editor", analytics: "analytics",
  "admin-profile": "profile", settings: "settings",
};
const GOOGLE_LOGIN_ERRORS: Record<string, string> = {
  unauthorized: "This Google account is not authorized for an active Admin account. Use Admin ID/email and password or contact the Main Admin.",
  unverified: "Google could not confirm this account’s email. Verify it and try again.",
  inactive: "This Admin account is inactive. Contact the Main Admin.",
  state: "The Google sign-in session expired or was invalid. Please try again.",
  configuration: "Google Sign-In is not configured yet. Use Admin ID/email and password.",
  cancelled: "Google sign-in was cancelled.",
  failed: "Google sign-in failed. Please try again or use password login.",
};
const adminTabFromPath = (pathname: string): AdminTab => {
  const slug = pathname.replace(/\/+$/, "").split("/").pop();
  return (Object.entries(ADMIN_TAB_PATHS).find(([, path]) => path === slug)?.[0] as AdminTab | undefined) || "dashboard";
};
function dueFromFollowUp(value?: string): Lead["due"] | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const target = new Date(`${value}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const difference = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  if (difference < 0) return "Overdue";
  if (difference === 0) return "Today";
  if (difference === 1) return "Tomorrow";
  return difference <= 7 ? "This week" : "Later";
}

export default function AdminPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(false);
  const [isMainAdmin, setIsMainAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeLeadOwners, setActiveLeadOwners] = useState<number | null>(null);
  const [values, setValues] = useState({ id: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState("");
  const [resetStep, setResetStep] = useState<"login" | "email" | "otp" | "password" | "success">("login");
  const [resetEmail, setResetEmail] = useState("");
  const [resetRequestId, setResetRequestId] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetNotice, setResetNotice] = useState("");
  const [resetError, setResetError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [activeTab, setActiveTab] = useState<AdminTab>(() => adminTabFromPath(window.location.pathname));
  useEffect(() => {
    if (authChecking) return;
    if (!authenticated) {
      if (location.pathname !== "/admin" || (location.search && !new URLSearchParams(location.search).has("google_error")) || location.hash) navigate("/admin", { replace: true });
      return;
    }
    const path = `/admin/${ADMIN_TAB_PATHS[activeTab]}`;
    if (location.pathname !== path || location.search || location.hash) navigate(path, { replace: true });
  }, [activeTab, authenticated, authChecking, location.pathname, location.search, location.hash, navigate]);
  useEffect(() => {
    const code = new URLSearchParams(location.search).get("google_error");
    if (!code) return;
    setError(GOOGLE_LOGIN_ERRORS[code] || GOOGLE_LOGIN_ERRORS.failed);
    navigate("/admin", { replace: true });
  }, [location.search, navigate]);
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);
  useEffect(() => {
    const tab = adminTabFromPath(location.pathname);
    setActiveTab(current => current === tab ? current : tab);
  }, [location.pathname]);
  const [legacyBackup, setLegacyBackup] = useState<Lead[]>([]), [legacySelected, setLegacySelected] = useState<string[]>([]), [legacyReviewOpen, setLegacyReviewOpen] = useState(false), [legacyNotice, setLegacyNotice] = useState("");

  // CRM Leads Store
  const { leads, updateLead, deleteLead, replaceLeads, clearView } = useRealtimeLeads();

  const importLegacyLeads = async () => {
    const items = legacyBackup.filter((lead) => legacySelected.includes(lead.id));
    if (!items.length) return;
    try {
      const result = await api<{ imported: number; skipped: number }>("/admin/leads/import", json("POST", { items }));
      setLegacyNotice(`${result.imported} browser backup lead${result.imported === 1 ? "" : "s"} imported; ${result.skipped} skipped as duplicates or invalid records.`);
      setLegacyReviewOpen(false);
      const first = await api<{ items: Lead[]; pages: number }>("/admin/leads?limit=100&page=1");
      const all = [...first.items];
      for (let page = 2; page <= first.pages; page += 1) all.push(...(await api<{ items: Lead[] }>(`/admin/leads?limit=100&page=${page}`)).items);
      replaceLeads(all);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not import the browser backup."); }
  };

  useEffect(() => {
    api<{ admin: { email: string; accountRole: string } }>("/auth/session").then(({ admin }) => { clearView(); setIsMainAdmin(admin.accountRole === "MAIN_ADMIN"); setActiveTab("dashboard"); setAuthenticated(true); }).catch(() => setAuthenticated(false)).finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let mounted = true;
    const loadActiveLeadOwners = async () => {
      try {
        const result = await api<{ metrics: { salesReps: number } }>("/admin/analytics");
        if (mounted) setActiveLeadOwners(result.metrics.salesReps);
      } catch {
        if (mounted) setActiveLeadOwners(null);
      }
    };
    void loadActiveLeadOwners();
    const timer = window.setInterval(() => { void loadActiveLeadOwners(); }, 10000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated) return;
    const loadLeads = async () => {
      try {
        const first = await api<{ items: Lead[]; pages: number }>("/admin/leads?limit=100&page=1");
        const all = [...first.items];
        for (let page = 2; page <= first.pages; page += 1) all.push(...(await api<{ items: Lead[] }>(`/admin/leads?limit=100&page=${page}`)).items);
        replaceLeads(all);
      } catch (err) { setError(err instanceof Error ? err.message : "Could not load leads."); }
    };
    void loadLeads();
  }, [authenticated]);

  // Global Settings Store
  const { settings, updateSettings, resetSettings } = useSiteSettings();

  // Content Stores for full website CRUD
  const {
    items: teamOpportunities,
    addItem: addTeam,
    updateItem: updateTeam,
    deleteItem: deleteTeam,
    resetToDefaults: resetTeam,
  } = useTeamOpportunities();

  const {
    items: usps,
    addItem: addUsp,
    updateItem: updateUsp,
    deleteItem: deleteUsp,
    resetToDefaults: resetUsps,
  } = useUspItems();

  const {
    items: strategySteps,
    addItem: addStrategy,
    updateItem: updateStrategy,
    deleteItem: deleteStrategy,
    resetToDefaults: resetStrategy,
  } = useStrategySteps();

  const {
    items: hwwSteps,
    addItem: addHww,
    updateItem: updateHww,
    deleteItem: deleteHww,
    resetToDefaults: resetHww,
  } = useHowWeWorkSteps();

  const {
    items: monitoringItems,
    addItem: addMonitoring,
    updateItem: updateMonitoring,
    deleteItem: deleteMonitoring,
    resetToDefaults: resetMonitoring,
  } = useMonitoringItems();

  // Sub-section for Website Editor
  const [contentSection, setContentSection] = useState<
    "usp" | "team" | "strategy" | "how-we-work" | "monitoring" | "general"
  >("usp");

  // Content Modal for website items CRUD
  interface ContentModalState {
    isOpen: boolean;
    section: "usp" | "team" | "strategy" | "how-we-work" | "monitoring" | null;
    editingId: string | null;
    num: string;
    tag: string;
    title: string;
    desc: string;
    extra: string;
  }

  const [contentModal, setContentModal] = useState<ContentModalState>({
    isOpen: false,
    section: null,
    editingId: null,
    num: "",
    tag: "",
    title: "",
    desc: "",
    extra: "",
  });

  // Local state for Site Settings form
  const [settingsForm, setSettingsForm] = useState(settings);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [siteError, setSiteError] = useState("");

  // Sync settingsForm when settings load
  useEffect(() => setSettingsForm(settings), [settings]);


  const handleOpenAddContent = (section: "usp" | "team" | "strategy" | "how-we-work" | "monitoring") => {
    let defaultNum = "01";
    let defaultTag = "";
    let defaultExtra = "";

    if (section === "usp") {
      defaultNum = String(usps.length + 1).padStart(2, "0");
      defaultTag = "Advantage";
      defaultExtra = "100% Guaranteed";
    } else if (section === "team") {
      defaultNum = String(teamOpportunities.length + 1).padStart(2, "0");
      defaultTag = "Opportunity";
    } else if (section === "strategy") {
      defaultNum = String(strategySteps.length + 1).padStart(2, "0");
      defaultTag = `Phase ${defaultNum}`;
      defaultExtra = "Milestone Deliverable";
    } else if (section === "how-we-work") {
      defaultNum = String(hwwSteps.length + 1).padStart(2, "0");
      defaultTag = "Execution";
      defaultExtra = "Key execution point 1\nKey execution point 2";
    } else if (section === "monitoring") {
      defaultNum = String(monitoringItems.length + 1).padStart(2, "0");
      defaultTag = "Metric";
      defaultExtra = "Real-time Telemetry";
    }

    setContentModal({
      isOpen: true,
      section,
      editingId: null,
      num: defaultNum,
      tag: defaultTag,
      title: "",
      desc: "",
      extra: defaultExtra,
    });
  };

  const persistContent = async (section: "usp" | "team" | "strategy" | "how-we-work" | "monitoring") => {
    const keys = { usp: "vorldx_usp_items_v1", team: "vorldx_team_opportunities_v1", strategy: "vorldx_strategy_steps_v1", "how-we-work": "vorldx_how_we_work_steps_v1", monitoring: "vorldx_monitoring_items_v1" };
    const items = JSON.parse(localStorage.getItem(keys[section]) || "[]");
    await api(`/admin/content/${section}`, json("PUT", items));
  };

  const handleOpenEditContent = (
    section: "usp" | "team" | "strategy" | "how-we-work" | "monitoring",
    item: any
  ) => {
    setContentModal({
      isOpen: true,
      section,
      editingId: item.id,
      num: item.num || "01",
      tag: item.tag || item.phase || "",
      title: item.title || "",
      desc: item.desc || "",
      extra:
        item.metric ||
        item.deliverable ||
        (Array.isArray(item.bullets) ? item.bullets.join("\n") : "") ||
        item.kpi ||
        "",
    });
  };

  const handleSaveContentItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!contentModal.section) return;

    const { section, editingId, num, tag, title, desc, extra } = contentModal;
    if (!title.trim()) {
      alert("Please provide an item title.");
      return;
    }

    if (section === "usp") {
      if (editingId) {
        updateUsp(editingId, { num, tag, title, desc, metric: extra || "Verified" });
      } else {
        addUsp({ num: num || String(usps.length + 1).padStart(2, "0"), tag, title, desc, metric: extra || "Verified" });
      }
    } else if (section === "team") {
      if (editingId) {
        updateTeam(editingId, { num, tag, title, desc });
      } else {
        addTeam({ num: num || String(teamOpportunities.length + 1).padStart(2, "0"), tag, title, desc });
      }
    } else if (section === "strategy") {
      if (editingId) {
        updateStrategy(editingId, { num, phase: tag || `Phase ${num}`, title, desc, deliverable: extra || "Deliverable" });
      } else {
        addStrategy({ num: num || String(strategySteps.length + 1).padStart(2, "0"), phase: tag || `Phase ${num}`, title, desc, deliverable: extra || "Deliverable" });
      }
    } else if (section === "how-we-work") {
      const bulletsList = extra
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      if (editingId) {
        updateHww(editingId, {
          num,
          tag,
          title,
          bullets: bulletsList.length > 0 ? bulletsList : [desc || "Operational execution step"],
        });
      } else {
        addHww({
          num: num || String(hwwSteps.length + 1).padStart(2, "0"),
          tag,
          title,
          bullets: bulletsList.length > 0 ? bulletsList : [desc || "Operational execution step"],
        });
      }
    } else if (section === "monitoring") {
      if (editingId) {
        updateMonitoring(editingId, { num, tag, title, desc, kpi: extra || "Real-time" });
      } else {
        addMonitoring({ num: num || String(monitoringItems.length + 1).padStart(2, "0"), tag, title, desc, kpi: extra || "Real-time" });
      }
    }

    try {
      await persistContent(section);
      setContentModal((prev) => ({ ...prev, isOpen: false }));
      setSiteError("");
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) { setSiteError(err instanceof Error ? err.message : "Could not save website content."); }
  };

  const handleDeleteContentItem = async (
    section: "usp" | "team" | "strategy" | "how-we-work" | "monitoring",
    id: string,
    title: string
  ) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      if (section === "usp") deleteUsp(id);
      else if (section === "team") deleteTeam(id);
      else if (section === "strategy") deleteStrategy(id);
      else if (section === "how-we-work") deleteHww(id);
      else if (section === "monitoring") deleteMonitoring(id);

      void persistContent(section).then(() => { setSiteError(""); setSaveSuccess(true); setTimeout(() => setSaveSuccess(false), 3000); }).catch((err) => setSiteError(err.message));
    }
  };

  const handleResetContentSection = async (section: "usp" | "team" | "strategy" | "how-we-work" | "monitoring") => {
    if (window.confirm("Restore this section to its default preset items? Any custom changes in this section will be replaced.")) {
      if (section === "usp") resetUsps();
      else if (section === "team") resetTeam();
      else if (section === "strategy") resetStrategy();
      else if (section === "how-we-work") resetHww();
      else if (section === "monitoring") resetMonitoring();

      void persistContent(section).then(() => { setSiteError(""); setSaveSuccess(true); setTimeout(() => setSaveSuccess(false), 3000); }).catch((err) => setSiteError(err.message));
    }
  };


  // Modal / Form state for Create & Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewLead, setViewLead] = useState<Lead | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    company: string;
    source: Lead["source"];
    campaign: string;
    value: string;
    stage: Lead["stage"];
    owner: string;
    nextAction: string;
    due: Lead["due"];
    followUpAt: string;
    score: string;
    ageDays: string;
  }>({
    name: "",
    company: "",
    source: "Organic search",
    campaign: "Core Campaign",
    value: "500000",
    stage: "New",
    owner: "R. Menon",
    nextAction: "First touch call",
    due: "Today",
    followUpAt: "",
    score: "75",
    ageDays: "1",
  });

  // Table filtering and search
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState<"all" | Lead["stage"]>("all");
  const [filterOwner, setFilterOwner] = useState("all");
  const [leadPage, setLeadPage] = useState(1);
  useEffect(() => {
    const openRecord = (event: Event) => { const record = (event as CustomEvent<{ type: string; id: string }>).detail; if (record?.type === "lead") { setSearch(record.id); setLeadPage(1); } };
    window.addEventListener("admin:open-record", openRecord);
    return () => window.removeEventListener("admin:open-record", openRecord);
  }, []);

  // Freeze background scrolling when any modal / popup is open
  useEffect(() => {
    const isAnyModalActive = isModalOpen || (contentModal.isOpen && contentModal.section !== null);
    if (isAnyModalActive) {
      const originalOverflow = document.body.style.overflow;
      const originalPaddingRight = document.body.style.paddingRight;
      const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;

      document.body.style.overflow = "hidden";
      if (scrollBarWidth > 0) {
        document.body.style.paddingRight = `${scrollBarWidth}px`;
      }

      return () => {
        document.body.style.overflow = originalOverflow;
        document.body.style.paddingRight = originalPaddingRight;
      };
    }
  }, [isModalOpen, contentModal.isOpen, contentModal.section]);

  useSeo({
    title: authenticated ? "Admin Panel - Live CRUD Leads & Pipeline | VorldX Reach" : "Admin Login | VorldX Reach",
    description: "Real-time administration, live lead CRUD operations, and pipeline management for VorldX Reach.",
    path: "/admin",
    robots: "noindex, nofollow",
  });


  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      const { admin } = await api<{ admin: { accountRole: string } }>("/auth/login", json("POST", { email: values.id, password: values.password }));
      clearView();
      setIsMainAdmin(admin.accountRole === "MAIN_ADMIN");
      setActiveTab("dashboard");
      setAuthenticated(true);
      setValues({ id: "", password: "" });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
      setValues((current) => ({ ...current, password: "" }));
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResetBusy(true); setResetError(""); setResetNotice("");
    try {
      const result = await api<{ requestId: string; message: string }>("/auth/password-reset/request", json("POST", { email: resetEmail }));
      setResetRequestId(result.requestId);
      setResetStep("otp");
      setResetNotice(result.message);
      setResendCooldown(60);
    } catch (err) { setResetError(err instanceof Error ? err.message : "Password reset email could not be sent."); }
    finally { setResetBusy(false); }
  }

  async function verifyResetOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setResetBusy(true); setResetError("");
    try {
      const result = await api<{ resetToken: string }>("/auth/password-reset/verify", json("POST", { requestId: resetRequestId, otp: resetOtp }));
      setResetToken(result.resetToken); setResetStep("password"); setResetNotice("");
    } catch (err) { setResetError(err instanceof Error ? err.message : "The verification code could not be verified."); }
    finally { setResetBusy(false); }
  }

  async function completePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setResetError("");
    if (resetPassword !== resetPasswordConfirm) { setResetError("The passwords do not match."); return; }
    setResetBusy(true);
    try {
      await api("/auth/password-reset/complete", json("POST", { resetToken, newPassword: resetPassword }));
      setResetStep("success"); setResetPassword(""); setResetPasswordConfirm(""); setResetToken("");
    } catch (err) { setResetError(err instanceof Error ? err.message : "Password could not be reset."); }
    finally { setResetBusy(false); }
  }

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      name: "",
      company: "",
      source: "Organic search",
      campaign: "Growth Q4",
      value: "450000",
      stage: "New",
      owner: "R. Menon",
      nextAction: "First touch call",
      due: "Today",
      followUpAt: "",
      score: "70",
      ageDays: "0",
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (lead: Lead) => {
    setEditingId(lead.id);
    setFormData({
      name: lead.name,
      company: lead.company,
      source: lead.source,
      campaign: lead.campaign,
      value: String(lead.value),
      stage: lead.stage,
      owner: lead.owner,
      nextAction: lead.nextAction,
      due: lead.due,
      followUpAt: lead.followUpAt || "",
      score: String(lead.score),
      ageDays: String(lead.ageDays),
    });
    setIsModalOpen(true);
  };

  // Submit Modal (Create or Update)
  const handleSubmitLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.company.trim()) return;

    const payload: Omit<Lead, "id"> = {
      name: formData.name.trim(),
      company: formData.company.trim(),
      source: formData.source,
      campaign: formData.campaign.trim() || "—",
      value: Number(formData.value) || 0,
      stage: formData.stage,
      owner: formData.owner.trim() || "Unassigned",
      nextAction: formData.nextAction.trim() || "Follow up",
      due: dueFromFollowUp(formData.followUpAt) || formData.due,
      followUpAt: formData.followUpAt || undefined,
      score: Math.min(100, Math.max(0, Number(formData.score) || 50)),
      ageDays: Math.max(0, Number(formData.ageDays) || 0),
    };

    try {
      if (editingId) {
        await api(`/admin/leads/${encodeURIComponent(editingId)}`, json("PUT", payload));
        updateLead(editingId, payload);
      } else {
        const { item } = await api<{ item: Lead }>("/admin/leads", json("POST", payload));
        replaceLeads([item, ...leads]);
      }
      setIsModalOpen(false);
      setEditingId(null);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save lead."); }
  };

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    const s = search.toLowerCase().trim();
    return leads.filter((l) => {
      const matchSearch =
        !s ||
        l.name.toLowerCase().includes(s) ||
        l.company.toLowerCase().includes(s) ||
        l.id.toLowerCase().includes(s) ||
        l.owner.toLowerCase().includes(s);
      const matchStage = filterStage === "all" || l.stage === filterStage;
      const matchOwner = filterOwner === "all" || l.owner === filterOwner;
      return matchSearch && matchStage && matchOwner;
    });
  }, [leads, search, filterStage, filterOwner]);
  const leadPageCount = Math.max(1, Math.ceil(filteredLeads.length / 10));
  const visibleLeads = filteredLeads.slice((leadPage - 1) * 10, leadPage * 10);
  useEffect(() => setLeadPage(1), [search, filterStage, filterOwner]);

  // Quick Stats Calculation
  const totalValue = useMemo(() => leads.reduce((acc, cur) => acc + cur.value, 0), [leads]);
  const wonCount = useMemo(() => leads.filter((l) => l.stage === "Won").length, [leads]);
  const activeCount = useMemo(() => leads.filter((l) => l.stage !== "Won" && l.stage !== "Lost").length, [leads]);

  if (authenticated) {
    return (
      <AdminWorkspace active={activeTab} isMainAdmin={isMainAdmin} onChange={(tab) => { if ((tab !== "admin-management" && tab !== "settings") || isMainAdmin) setActiveTab(tab); }} onLogout={async () => { try { await api("/auth/logout", json("POST")); } finally { setAuthenticated(false); setIsMainAdmin(false); setActiveTab("crud"); } }}>
      <section className="min-h-[calc(100vh-4rem)] py-0">
        <Container className="max-w-[1440px] px-3 sm:px-6 lg:px-8">
                    {error && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}
          {activeTab === "admin-management" ? (isMainAdmin ? <AdminManagement /> : <div role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">Main Admin access is required for Admin Management.</div>) : activeTab === "settings" ? (isMainAdmin ? <AdminSystemSettings /> : <div role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">Main Admin access is required for System Settings.</div>) : activeTab === "demo-onboarding-requests" ? <AdminDemoOnboardingRequests /> : activeTab === "sales-network-applications" ? <AdminSalesNetworkApplications /> : activeTab === "notifications" ? <AdminNotificationPage onChange={setActiveTab} /> : activeTab === "dashboard" || activeTab === "analytics" || activeTab === "jobs" || activeTab === "applications" || activeTab === "admin-profile" ? (
            <AdminSection active={activeTab} onChange={setActiveTab} />
          ) : activeTab === "site-editor" ? (
            /* =========================================================================
               FULL WEBSITE CONTENT EDITOR (COMPLETE CRUD SUITE)
               ========================================================================= */
            <div className="mt-2 space-y-5 sm:mt-3 sm:space-y-6">
              {/* Top Banner Alert / Success */}
              {siteError ? <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{siteError}</div> : null}
              {saveSuccess ? (
                <div className="flex items-center justify-between rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 sm:p-4 text-emerald-400 backdrop-blur-md">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <Check className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                    <span className="text-[13px] sm:text-[14px] font-semibold leading-tight">
                      Changes saved successfully. Public pages load the saved content from the server.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSaveSuccess(false)}
                    className="text-muted hover:text-ink ml-2 shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : null}

              {/* Sub-navigation Tabs: touch-scrollable on mobile */}
              <div className="flex items-center gap-1.5 sm:gap-2 border-b border-[var(--color-glass-line)] pb-3 sm:pb-4 overflow-x-auto no-scrollbar scroll-smooth -mx-3 px-3 sm:mx-0 sm:px-0">
                <button
                  type="button"
                  onClick={() => setContentSection("usp")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-3 sm:px-4 py-2 text-[12px] sm:text-[13px] font-semibold transition-all flex items-center gap-1.5 sm:gap-2 shrink-0",
                    contentSection === "usp"
                      ? "bg-[var(--color-gold)] text-[#141207] shadow-sm font-bold"
                      : "text-muted hover:text-ink hover:bg-[var(--color-glass-panel)]"
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>USPs ({usps.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setContentSection("team")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-3 sm:px-4 py-2 text-[12px] sm:text-[13px] font-semibold transition-all flex items-center gap-1.5 sm:gap-2 shrink-0",
                    contentSection === "team"
                      ? "bg-[var(--color-gold)] text-[#141207] shadow-sm font-bold"
                      : "text-muted hover:text-ink hover:bg-[var(--color-glass-panel)]"
                  )}
                >
                  <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Team ({teamOpportunities.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setContentSection("strategy")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-3 sm:px-4 py-2 text-[12px] sm:text-[13px] font-semibold transition-all flex items-center gap-1.5 sm:gap-2 shrink-0",
                    contentSection === "strategy"
                      ? "bg-[var(--color-gold)] text-[#141207] shadow-sm font-bold"
                      : "text-muted hover:text-ink hover:bg-[var(--color-glass-panel)]"
                  )}
                >
                  <Milestone className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Strategy ({strategySteps.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setContentSection("how-we-work")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-3 sm:px-4 py-2 text-[12px] sm:text-[13px] font-semibold transition-all flex items-center gap-1.5 sm:gap-2 shrink-0",
                    contentSection === "how-we-work"
                      ? "bg-[var(--color-gold)] text-[#141207] shadow-sm font-bold"
                      : "text-muted hover:text-ink hover:bg-[var(--color-glass-panel)]"
                  )}
                >
                  <CheckSquare className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>How We Work ({hwwSteps.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setContentSection("monitoring")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-3 sm:px-4 py-2 text-[12px] sm:text-[13px] font-semibold transition-all flex items-center gap-1.5 sm:gap-2 shrink-0",
                    contentSection === "monitoring"
                      ? "bg-[var(--color-gold)] text-[#141207] shadow-sm font-bold"
                      : "text-muted hover:text-ink hover:bg-[var(--color-glass-panel)]"
                  )}
                >
                  <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Monitoring ({monitoringItems.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setContentSection("general")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-3 sm:px-4 py-2 text-[12px] sm:text-[13px] font-semibold transition-all flex items-center gap-1.5 sm:gap-2 shrink-0",
                    contentSection === "general"
                      ? "bg-[var(--color-gold)] text-[#141207] shadow-sm font-bold"
                      : "text-muted hover:text-ink hover:bg-[var(--color-glass-panel)]"
                  )}
                >
                  <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Brand & Social</span>
                </button>
              </div>

              {/* 1. USPs CRUD VIEW */}
              {contentSection === "usp" ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-ink">
                          Unique Selling Propositions (USPs)
                        </h2>
                        <a
                          href="/usp"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-2.5 py-0.5 text-[11.5px] font-medium text-muted hover:text-[var(--color-gold)] transition-colors"
                        >
                          <span>Preview Live</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <p className="mt-1 text-[12.5px] sm:text-[13.5px] text-muted">
                        Manage competitive advantages and startup differentiators displayed on the USP page.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetContentSection("usp")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Reset
                      </Button>
                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => handleOpenAddContent("usp")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add USP
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {usps.map((usp, idx) => (
                      <Card
                        key={usp.id}
                        glass
                        interactive={false}
                        className="p-4 sm:p-5 flex flex-col justify-between rounded-2xl border border-[var(--color-glass-line)] hover:border-[var(--color-gold)]/30 transition-all duration-200"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-glass-line)] pb-2.5 sm:pb-3">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center justify-center h-6 sm:h-7 px-2 rounded-md font-mono text-[11px] sm:text-[12px] font-bold bg-[var(--color-glass-panel)] border border-[var(--color-glass-line)] text-[var(--color-gold)]">
                                {usp.num || String(idx + 1).padStart(2, "0")}
                              </span>
                              <Badge tone="gold" className="text-[11px]">{usp.tag}</Badge>
                            </div>

                            <span className="text-[10.5px] sm:text-[11px] font-mono font-medium text-[var(--color-gold)] bg-[var(--color-gold)]/10 px-2 py-0.5 rounded-md border border-[var(--color-gold)]/20 truncate max-w-[120px]">
                              {usp.metric}
                            </span>
                          </div>

                          <h3 className="mt-3 sm:mt-4 font-display text-[15.5px] sm:text-[16.5px] font-bold text-ink">
                            {usp.title}
                          </h3>
                          <p className="mt-1.5 sm:mt-2 text-[12.5px] sm:text-[13px] leading-relaxed text-muted line-clamp-3">
                            {usp.desc}
                          </p>
                        </div>

                        <div className="mt-4 sm:mt-5 pt-3 border-t border-[var(--color-glass-line)] flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditContent("usp", usp)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-line)] text-[12px] sm:text-[12.5px] font-medium text-ink hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors flex-1 sm:flex-initial"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteContentItem("usp", usp.id, usp.title)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 text-[12px] sm:text-[12.5px] font-medium text-rose-500 hover:bg-rose-500/10 transition-colors flex-1 sm:flex-initial"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* 2. TEAM & NETWORK CRUD VIEW */}
              {contentSection === "team" ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-ink">
                          Team & Network Opportunities
                        </h2>
                        <a
                          href="/team-network"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-2.5 py-0.5 text-[11.5px] font-medium text-muted hover:text-[var(--color-gold)] transition-colors"
                        >
                          <span>Preview Live</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <p className="mt-1 text-[12.5px] sm:text-[13.5px] text-muted">
                        Sales career opportunities, growth paths, and revenue sharing plans.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetContentSection("team")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Reset
                      </Button>
                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => handleOpenAddContent("team")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Role
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {teamOpportunities.map((item, idx) => (
                      <Card
                        key={item.id}
                        glass
                        interactive={false}
                        className="p-4 sm:p-5 flex flex-col justify-between rounded-2xl border border-[var(--color-glass-line)] hover:border-[var(--color-gold)]/30 transition-all duration-200"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-glass-line)] pb-2.5 sm:pb-3">
                            <span className="inline-flex items-center justify-center h-6 sm:h-7 px-2 rounded-md font-mono text-[11px] sm:text-[12px] font-bold bg-[var(--color-glass-panel)] border border-[var(--color-glass-line)] text-[var(--color-gold)]">
                              {item.num || String(idx + 1).padStart(2, "0")}
                            </span>
                            <Badge tone="mint" className="text-[11px]">{item.tag}</Badge>
                          </div>

                          <h3 className="mt-3 sm:mt-4 font-display text-[15.5px] sm:text-[16.5px] font-bold text-ink">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 sm:mt-2 text-[12.5px] sm:text-[13px] leading-relaxed text-muted line-clamp-3">
                            {item.desc}
                          </p>
                        </div>

                        <div className="mt-4 sm:mt-5 pt-3 border-t border-[var(--color-glass-line)] flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditContent("team", item)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-line)] text-[12px] sm:text-[12.5px] font-medium text-ink hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors flex-1 sm:flex-initial"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteContentItem("team", item.id, item.title)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 text-[12px] sm:text-[12.5px] font-medium text-rose-500 hover:bg-rose-500/10 transition-colors flex-1 sm:flex-initial"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* 3. STRATEGY PLAN CRUD VIEW */}
              {contentSection === "strategy" ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-ink">
                          Strategic Growth Roadmap (5-Phase Plan)
                        </h2>
                        <a
                          href="/strategy"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-2.5 py-0.5 text-[11.5px] font-medium text-muted hover:text-[var(--color-gold)] transition-colors"
                        >
                          <span>Preview Live</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <p className="mt-1 text-[12.5px] sm:text-[13.5px] text-muted">
                        Roadmap phases from Market Entry to National Scaling.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetContentSection("strategy")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Reset
                      </Button>
                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => handleOpenAddContent("strategy")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Phase
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {strategySteps.map((step, idx) => (
                      <Card
                        key={step.id}
                        glass
                        interactive={false}
                        className="p-4 sm:p-5 flex flex-col justify-between rounded-2xl border border-[var(--color-glass-line)] hover:border-[var(--color-gold)]/30 transition-all duration-200"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-glass-line)] pb-2.5 sm:pb-3">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center justify-center h-6 sm:h-7 px-2 rounded-md font-mono text-[11px] sm:text-[12px] font-bold bg-[var(--color-glass-panel)] border border-[var(--color-glass-line)] text-[var(--color-gold)]">
                                {step.num || String(idx + 1).padStart(2, "0")}
                              </span>
                              <Badge tone="blue" className="text-[11px]">{step.phase}</Badge>
                            </div>

                            <span className="text-[10.5px] sm:text-[11px] font-mono text-muted max-w-[120px] truncate">
                              {step.deliverable}
                            </span>
                          </div>

                          <h3 className="mt-3 sm:mt-4 font-display text-[15.5px] sm:text-[16.5px] font-bold text-ink">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 sm:mt-2 text-[12.5px] sm:text-[13px] leading-relaxed text-muted line-clamp-3">
                            {step.desc}
                          </p>
                        </div>

                        <div className="mt-4 sm:mt-5 pt-3 border-t border-[var(--color-glass-line)] flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditContent("strategy", step)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-line)] text-[12px] sm:text-[12.5px] font-medium text-ink hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors flex-1 sm:flex-initial"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteContentItem("strategy", step.id, step.title)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 text-[12px] sm:text-[12.5px] font-medium text-rose-500 hover:bg-rose-500/10 transition-colors flex-1 sm:flex-initial"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* 4. HOW WE WORK CRUD VIEW */}
              {contentSection === "how-we-work" ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-ink">
                          How We Work (Operational Steps)
                        </h2>
                        <a
                          href="/how-we-work"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-2.5 py-0.5 text-[11.5px] font-medium text-muted hover:text-[var(--color-gold)] transition-colors"
                        >
                          <span>Preview Live</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <p className="mt-1 text-[12.5px] sm:text-[13.5px] text-muted">
                        5-step operational framework with deliverables and execution bullets.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetContentSection("how-we-work")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Reset
                      </Button>
                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => handleOpenAddContent("how-we-work")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Step
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {hwwSteps.map((step, idx) => (
                      <Card
                        key={step.id}
                        glass
                        interactive={false}
                        className="p-4 sm:p-5 flex flex-col justify-between rounded-2xl border border-[var(--color-glass-line)] hover:border-[var(--color-gold)]/30 transition-all duration-200"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-glass-line)] pb-2.5 sm:pb-3">
                            <span className="inline-flex items-center justify-center h-6 sm:h-7 px-2 rounded-md font-mono text-[11px] sm:text-[12px] font-bold bg-[var(--color-glass-panel)] border border-[var(--color-glass-line)] text-[var(--color-gold)]">
                              {step.num || String(idx + 1).padStart(2, "0")}
                            </span>
                            <Badge tone="violet" className="text-[11px]">{step.tag}</Badge>
                          </div>

                          <h3 className="mt-3 sm:mt-4 font-display text-[15.5px] sm:text-[16.5px] font-bold text-ink">
                            {step.title}
                          </h3>

                          <ul className="mt-2.5 sm:mt-3 space-y-1.5">
                            {(step.bullets || []).map((b, bIdx) => (
                              <li key={bIdx} className="text-[12px] sm:text-[12.5px] text-muted flex items-start gap-1.5">
                                <span className="text-[var(--color-gold)] mt-0.5">•</span>
                                <span className="line-clamp-2">{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-4 sm:mt-5 pt-3 border-t border-[var(--color-glass-line)] flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditContent("how-we-work", step)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-line)] text-[12px] sm:text-[12.5px] font-medium text-ink hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors flex-1 sm:flex-initial"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteContentItem("how-we-work", step.id, step.title)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 text-[12px] sm:text-[12.5px] font-medium text-rose-500 hover:bg-rose-500/10 transition-colors flex-1 sm:flex-initial"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* 5. MONITORING SYSTEM CRUD VIEW */}
              {contentSection === "monitoring" ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-ink">
                          Monitoring System & Telemetry
                        </h2>
                        <a
                          href="/monitoring"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-glass-line)] bg-[var(--color-glass-panel)] px-2.5 py-0.5 text-[11.5px] font-medium text-muted hover:text-[var(--color-gold)] transition-colors"
                        >
                          <span>Preview Live</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <p className="mt-1 text-[12.5px] sm:text-[13.5px] text-muted">
                        Pipeline observability, executive reporting dashboards, and feedback loops.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetContentSection("monitoring")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Reset
                      </Button>
                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => handleOpenAddContent("monitoring")}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Metric
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {monitoringItems.map((item, idx) => (
                      <Card
                        key={item.id}
                        glass
                        interactive={false}
                        className="p-4 sm:p-5 flex flex-col justify-between rounded-2xl border border-[var(--color-glass-line)] hover:border-[var(--color-gold)]/30 transition-all duration-200"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-glass-line)] pb-2.5 sm:pb-3">
                            <span className="inline-flex items-center justify-center h-6 sm:h-7 px-2 rounded-md font-mono text-[11px] sm:text-[12px] font-bold bg-[var(--color-glass-panel)] border border-[var(--color-glass-line)] text-[var(--color-gold)]">
                              {item.num || String(idx + 1).padStart(2, "0")}
                            </span>
                            <Badge tone="blue" className="text-[11px]">{item.tag}</Badge>
                          </div>

                          <h3 className="mt-3 sm:mt-4 font-display text-[15.5px] sm:text-[16.5px] font-bold text-ink">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 sm:mt-2 text-[12.5px] sm:text-[13px] leading-relaxed text-muted line-clamp-3">
                            {item.desc}
                          </p>

                          <div className="mt-2.5 sm:mt-3">
                            <span className="text-[11px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                              {item.kpi}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 sm:mt-5 pt-3 border-t border-[var(--color-glass-line)] flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditContent("monitoring", item)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-line)] text-[12px] sm:text-[12.5px] font-medium text-ink hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors flex-1 sm:flex-initial"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteContentItem("monitoring", item.id, item.title)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 text-[12px] sm:text-[12.5px] font-medium text-rose-500 hover:bg-rose-500/10 transition-colors flex-1 sm:flex-initial"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* 6. BRAND & SOCIAL LINKS VIEW */}
              {contentSection === "general" ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-ink">
                        Brand Identity, Contact & Social Links
                      </h2>
                      <p className="mt-1 text-[12.5px] sm:text-[13.5px] text-muted">
                        Global settings that sync instantly to the Navbar, Hero banner, and Footer across every device.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (window.confirm("Restore default brand identity and contact links?")) {
                            api("/admin/settings", json("PUT", DEFAULT_SITE_SETTINGS)).then(() => { resetSettings(); setSettingsForm(DEFAULT_SITE_SETTINGS); setSaveSuccess(true); setTimeout(() => setSaveSuccess(false), 3000); }).catch((err) => setSiteError(err.message));
                          }
                        }}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Reset
                      </Button>

                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => { api("/admin/settings", json("PUT", settingsForm)).then(() => { updateSettings(settingsForm); setSiteError(""); setSaveSuccess(true); setTimeout(() => setSaveSuccess(false), 4000); }).catch((err) => setSiteError(err.message)); }}
                        className="flex-1 sm:flex-initial justify-center text-[12px] sm:text-[13px]"
                      >
                        <Save className="h-3.5 w-3.5 mr-1.5" />
                        Save All
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2">
                    {/* Panel 1: Brand & Hero Copy */}
                    <Card glass interactive={false} className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[var(--color-glass-line)] space-y-4 sm:space-y-5">
                      <div className="border-b border-[var(--color-glass-line)] pb-3 sm:pb-4">
                        <h3 className="font-display text-base sm:text-lg font-bold text-ink flex items-center gap-2">
                          <Settings className="h-4 w-4 text-[var(--color-gold)] shrink-0" />
                          <span>Brand Identity & Hero Headline</span>
                        </h3>
                        <p className="text-[12px] sm:text-[12.5px] text-muted mt-0.5">Primary title, slogan, and tagline displayed across pages.</p>
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Brand Name</label>
                        <input
                          type="text"
                          value={settingsForm.brandName}
                          onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                          className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Hero Tagline / Badge</label>
                        <input
                          type="text"
                          value={settingsForm.brandTagline}
                          onChange={(e) => setSettingsForm({ ...settingsForm, brandTagline: e.target.value })}
                          className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Hero Subheadline</label>
                        <textarea
                          rows={3}
                          value={settingsForm.heroSubheadline}
                          onChange={(e) => setSettingsForm({ ...settingsForm, heroSubheadline: e.target.value })}
                          className="mt-1 sm:mt-1.5 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] p-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Footer Brand Description</label>
                        <textarea
                          rows={3}
                          value={settingsForm.brandDescription}
                          onChange={(e) => setSettingsForm({ ...settingsForm, brandDescription: e.target.value })}
                          className="mt-1 sm:mt-1.5 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] p-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>
                    </Card>

                    {/* Panel 2: Contact Details & Social Links */}
                    <Card glass interactive={false} className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[var(--color-glass-line)] space-y-4 sm:space-y-5">
                      <div className="border-b border-[var(--color-glass-line)] pb-3 sm:pb-4">
                        <h3 className="font-display text-base sm:text-lg font-bold text-ink flex items-center gap-2">
                          <Globe className="h-4 w-4 text-[var(--color-gold)] shrink-0" />
                          <span>Contact & Social Channels</span>
                        </h3>
                        <p className="text-[12px] sm:text-[12.5px] text-muted mt-0.5">Control where emails land and the social media icons in the footer.</p>
                      </div>

                      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                        <div>
                          <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Official Contact Email</label>
                          <input
                            type="email"
                            value={settingsForm.email}
                            onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                            className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Location / City</label>
                          <input
                            type="text"
                            value={settingsForm.location}
                            onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                            className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">YouTube Channel Link</label>
                        <input
                          type="url"
                          value={settingsForm.youtubeUrl}
                          onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })}
                          placeholder="https://www.youtube.com/@channel"
                          className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Facebook Page Link</label>
                        <input
                          type="url"
                          value={settingsForm.facebookUrl}
                          onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
                          placeholder="https://www.facebook.com/..."
                          className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Instagram Profile Link</label>
                        <input
                          type="url"
                          value={settingsForm.instagramUrl}
                          onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                          placeholder="https://www.instagram.com/..."
                          className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Ecosystem URL ("Visit Our Ecosystem" button)</label>
                        <input
                          type="url"
                          value={settingsForm.ecosystemUrl}
                          onChange={(e) => setSettingsForm({ ...settingsForm, ecosystemUrl: e.target.value })}
                          placeholder="https://www.vorldx.com/"
                          className="mt-1 sm:mt-1.5 h-10 sm:h-11 w-full rounded-xl sm:rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 sm:px-3.5 text-[13.5px] sm:text-[14px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        />
                      </div>
                    </Card>
                  </div>

                  <div className="flex justify-end pt-3 sm:pt-4">
                    <Button
                      type="button"
                      variant="gold"
                      size="lg"
                      className="w-full sm:w-auto px-6 sm:px-8 shadow-[0_12px_36px_-12px_var(--color-gold)] font-bold text-[14px] sm:text-[15px] justify-center"
                      onClick={() => { api("/admin/settings", json("PUT", settingsForm)).then(() => { updateSettings(settingsForm); setSiteError(""); setSaveSuccess(true); setTimeout(() => setSaveSuccess(false), 4000); }).catch((err) => setSiteError(err.message)); }}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save All Changes to Live Website
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (

            <div className="mt-2 space-y-5 sm:mt-3 sm:space-y-6">
              {/* Stat Cards */}
              <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
                <Card glass interactive={false} className="p-3.5 sm:p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-wider truncate">Pipeline</span>
                    <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--color-gold)] shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 font-display text-lg sm:text-2xl font-bold text-ink truncate">{inr(totalValue)}</p>
                  <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-[12px] text-muted">{leads.length} deals</p>
                </Card>

                <Card glass interactive={false} className="p-3.5 sm:p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-wider truncate">Active Deals</span>
                    <Target className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--color-blue)] shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 font-display text-lg sm:text-2xl font-bold text-ink">{activeCount}</p>
                  <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-[12px] text-muted">In progress</p>
                </Card>

                <Card glass interactive={false} className="p-3.5 sm:p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-wider truncate">Closed Won</span>
                    <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500 shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 font-display text-lg sm:text-2xl font-bold text-ink">{wonCount}</p>
                  <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-[12px] text-muted">Onboarded</p>
                </Card>

                <Card glass interactive={false} className="p-3.5 sm:p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-wider truncate">Lead Owners</span>
                    <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--color-violet)] shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 font-display text-lg sm:text-2xl font-bold text-ink">{activeLeadOwners === null ? "—" : `${activeLeadOwners} Active`}</p>
                  <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-[12px] text-muted">Owners on active deals</p>
                </Card>
              </div>

              {/* CRUD Controls & Search Bar */}
              <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 flex-1">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      type="text"
                      placeholder="Search company, contact, owner..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] pl-9 pr-4 text-[13px] sm:text-[13.5px] text-ink placeholder:text-muted focus:border-[var(--color-gold)] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-muted shrink-0" />
                    <select
                      value={filterStage}
                      onChange={(e) => setFilterStage(e.target.value as any)}
                      className="h-10 w-full sm:w-auto rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[12.5px] sm:text-[13px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                    >
                      <option value="all">All Stages ({leads.length})</option>
                      {STAGES.map((stg) => (
                        <option key={stg} value={stg}>
                          {stg} ({leads.filter((l) => l.stage === stg).length})
                        </option>
                      ))}
                    </select>
                  </div>
                  <select value={filterOwner} onChange={(e) => setFilterOwner(e.target.value)} aria-label="Filter by owner" className="h-10 w-full sm:w-auto rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[12.5px] sm:text-[13px] text-ink focus:border-[var(--color-gold)] focus:outline-none">
                    <option value="all">All Owners</option>
                    {[...new Set(leads.map((lead) => lead.owner).filter(Boolean))].sort().map((owner) => <option key={owner} value={owner}>{owner}</option>)}
                  </select>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                  <Button variant="outline" size="sm" onClick={() => { const backup = readLegacyLeadBackup(); setLegacyBackup(backup); setLegacySelected(backup.map((lead) => lead.id)); setLegacyReviewOpen(true); }} className="flex-1 md:flex-initial justify-center text-[12px] sm:text-[13px]">Review browser backup</Button>
                  <Button variant="gold" size="sm" onClick={handleOpenCreate} className="flex-1 md:flex-initial justify-center text-[12px] sm:text-[13px]">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Lead
                  </Button>
                </div>
              </div>

              {/* Real-time CRUD Table - Fully scrollable on mobile */}
              <Card glass interactive={false} className="overflow-hidden p-0 rounded-2xl border border-[var(--color-glass-line)]">
                <div className="overflow-x-auto no-scrollbar scroll-smooth">
                  <table className="w-full min-w-[700px] text-left text-[13px] sm:text-[13.5px]">
                    <thead className="border-b border-[var(--color-glass-line)] bg-[color-mix(in_oklab,var(--color-surface)_50%,transparent)] font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <tr>
                        <th className="px-5 py-3.5">ID / Company</th>
                        <th className="px-4 py-3.5">Contact Name</th>
                        <th className="px-4 py-3.5">Stage</th>
                        <th className="px-4 py-3.5">Value (INR)</th>
                        <th className="px-4 py-3.5">Owner</th>
                        <th className="px-4 py-3.5">Next Action</th>
                        <th className="px-4 py-3.5">Due</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-glass-line)]">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-muted">
                            No matching leads found. Click "Add New Lead" to create one.
                          </td>
                        </tr>
                      ) : (
                        visibleLeads.map((lead) => (
                          <tr
                            key={lead.id}
                            className="transition-colors hover:bg-[color-mix(in_oklab,var(--color-ink)_3%,transparent)]"
                          >
                            <td className="px-5 py-4">
                              <span className="font-mono text-[11px] text-muted">{lead.id}</span>
                              <div className="font-semibold text-ink">{lead.company}</div>
                            </td>
                            <td className="px-4 py-4 text-ink">{lead.name}</td>
                            <td className="px-4 py-4">
                              <Badge
                                tone={
                                  lead.stage === "Won"
                                    ? "mint"
                                    : lead.stage === "Lost"
                                    ? "rose"
                                    : lead.stage === "Negotiation"
                                    ? "gold"
                                    : "neutral"
                                }
                              >
                                {lead.stage}
                              </Badge>
                            </td>
                            <td className="px-4 py-4 font-mono font-semibold text-ink">{inr(lead.value)}</td>
                            <td className="px-4 py-4 text-muted">{lead.owner}</td>
                            <td className="px-4 py-4 text-ink max-w-[200px] truncate">{lead.nextAction}</td>
                            <td className="px-4 py-4">
                              {(() => { const due = dueFromFollowUp(lead.followUpAt) || lead.due; return <span
                                className={cn(
                                  "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                                  due === "Overdue" ? "bg-rose-500/10 text-rose-500" : due === "Today" ? "bg-amber-500/10 text-amber-500" : "bg-slate-500/10 text-muted",
                                )}
                              >{due}</span>; })()}
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button type="button" onClick={() => setViewLead(lead)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-line)] text-muted transition-colors hover:border-[var(--color-gold)] hover:text-ink" title="View lead details" aria-label={`View ${lead.company}`}>
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(lead)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-line)] text-muted transition-colors hover:border-[var(--color-gold)] hover:text-ink"
                                  title="Edit Lead"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`Are you sure you want to delete lead ${lead.id} (${lead.company})?`)) {
                              api(`/admin/leads/${encodeURIComponent(lead.id)}`, json("DELETE")).then(() => deleteLead(lead.id)).catch((err) => setError(err.message));
                                    }
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-line)] text-muted transition-colors hover:border-rose-500 hover:text-rose-500"
                                  title="Delete Lead"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-glass-line)] px-4 py-3 text-sm text-muted">
                  <span>{filteredLeads.length ? `${(leadPage - 1) * 10 + 1}“${Math.min(leadPage * 10, filteredLeads.length)} of ${filteredLeads.length}` : "0 leads"}</span>
                  <div className="flex items-center gap-2"><button type="button" disabled={leadPage <= 1} onClick={() => setLeadPage((p) => p - 1)} className="rounded-lg border border-[var(--color-glass-line)] px-3 py-1.5 disabled:opacity-40">Previous</button><span>Page {leadPage} of {leadPageCount}</span><button type="button" disabled={leadPage >= leadPageCount} onClick={() => setLeadPage((p) => p + 1)} className="rounded-lg border border-[var(--color-glass-line)] px-3 py-1.5 disabled:opacity-40">Next</button></div>
                </div>
              </Card>
              {legacyNotice && <p role="status" className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-500">{legacyNotice}</p>}
              {legacyReviewOpen && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="legacy-backup-title" className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-surface)] p-5 sm:p-7"><div className="flex items-start justify-between gap-4"><div><h2 id="legacy-backup-title" className="text-lg font-bold text-ink">Review saved browser leads</h2><p className="mt-1 text-sm text-muted">Select the records to import. Existing server records are kept and duplicate entries are skipped.</p></div><button type="button" aria-label="Close backup review" onClick={() => setLegacyReviewOpen(false)}><X className="h-5 w-5 text-muted"/></button></div>{legacyBackup.length ? <div className="mt-5 max-h-[50vh] space-y-2 overflow-y-auto">{legacyBackup.map((lead) => <label key={lead.id} className="flex items-start gap-3 rounded-xl border border-[var(--color-glass-line)] p-3 text-sm"><input type="checkbox" checked={legacySelected.includes(lead.id)} onChange={(event) => setLegacySelected((current) => event.target.checked ? [...new Set([...current, lead.id])] : current.filter((id) => id !== lead.id))}/><span className="min-w-0"><strong className="text-ink">{lead.company}</strong><span className="block break-words text-muted">{lead.name} · {lead.id}</span></span></label>)}</div> : <p className="mt-5 rounded-xl border border-[var(--color-glass-line)] p-4 text-sm text-muted">No saved browser lead backup was found in this browser.</p>}<div className="mt-5 flex flex-wrap justify-end gap-2"><Button variant="outline" onClick={() => setLegacyReviewOpen(false)}>Cancel</Button><Button variant="gold" disabled={!legacySelected.length} onClick={() => void importLegacyLeads()}>Import selected ({legacySelected.length})</Button></div></section></div>}
            </div>
          )}

          {/* Modal for Create / Edit */}
          {viewLead ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md" onClick={() => setViewLead(null)}><div className="w-full max-w-lg" role="dialog" aria-modal="true" aria-label={`Lead details: ${viewLead.company}`} onClick={(e) => e.stopPropagation()}><Card glass interactive={false} className="w-full max-w-lg p-5 sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="font-mono text-xs text-muted">{viewLead.id}</p><h2 className="mt-1 text-xl font-bold text-ink">{viewLead.company}</h2><p className="text-sm text-muted">{viewLead.name}</p></div><button type="button" aria-label="Close lead details" onClick={() => setViewLead(null)} className="text-muted"><X/></button></div><dl className="mt-5 grid grid-cols-2 gap-4 text-sm"><div><dt className="text-muted">Stage</dt><dd className="mt-1 font-medium text-ink">{viewLead.stage}</dd></div><div><dt className="text-muted">Deal value</dt><dd className="mt-1 font-medium text-ink">{inr(viewLead.value)}</dd></div><div><dt className="text-muted">Owner</dt><dd className="mt-1 font-medium text-ink">{viewLead.owner}</dd></div><div><dt className="text-muted">Source</dt><dd className="mt-1 font-medium text-ink">{viewLead.source}</dd></div><div><dt className="text-muted">Campaign</dt><dd className="mt-1 break-words font-medium text-ink">{viewLead.campaign}</dd></div><div><dt className="text-muted">Next action</dt><dd className="mt-1 break-words font-medium text-ink">{viewLead.nextAction}</dd></div><div><dt className="text-muted">Due</dt><dd className="mt-1 font-medium text-ink">{dueFromFollowUp(viewLead.followUpAt) || viewLead.due}{viewLead.followUpAt ? ` · ${viewLead.followUpAt}` : ""}</dd></div><div><dt className="text-muted">Lead score</dt><dd className="mt-1 font-medium text-ink">{viewLead.score}</dd></div></dl><div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={() => setViewLead(null)}>Close</Button><Button variant="gold" onClick={() => { setViewLead(null); handleOpenEdit(viewLead); }}>Edit lead</Button></div></Card></div></div> : null}
          {isModalOpen ? (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-md overflow-y-auto overscroll-contain"
              onClick={() => setIsModalOpen(false)}
            >
              <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl my-auto">
                <Card glass interactive={false} className="w-full p-4 sm:p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-[var(--color-glass-line)] shadow-2xl max-h-[92vh] flex flex-col">
                <div className="flex items-center justify-between border-b border-[var(--color-glass-line)] pb-3 sm:pb-4 shrink-0">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-ink">
                    {editingId ? `Edit Lead (${editingId})` : "Add New Lead"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-[color-mix(in_oklab,var(--color-ink)_8%,transparent)] hover:text-ink"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmitLead} className="mt-4 sm:mt-5 space-y-3.5 sm:space-y-4 overflow-y-auto pr-1 no-scrollbar">
                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Contact Person *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        placeholder="e.g. Ramesh Gupta"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Company / Org *</label>
                      <input
                        type="text"
                        required
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        placeholder="e.g. Zenith Tech Solutions"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Deal Value (INR)</label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={formData.value}
                        onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Sales Stage</label>
                      <select
                        value={formData.stage}
                        onChange={(e) => setFormData({ ...formData, stage: e.target.value as any })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Lead Source</label>
                      <select
                        value={formData.source}
                        onChange={(e) => setFormData({ ...formData, source: e.target.value as any })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      >
                        {SOURCES.map((src) => (
                          <option key={src} value={src}>
                            {src}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Assigned Owner</label>
                      <input
                        type="text"
                        value={formData.owner}
                        onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        placeholder="e.g. R. Menon"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Next Action</label>
                      <input
                        type="text"
                        value={formData.nextAction}
                        onChange={(e) => setFormData({ ...formData, nextAction: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                        placeholder="e.g. Product walkthrough"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Due Timeline</label>
                      <select
                        value={formData.due}
                        onChange={(e) => setFormData({ ...formData, due: e.target.value as any })}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      >
                        {DUES.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">Follow-up Date</label>
                    <input type="date" value={formData.followUpAt} onChange={(e) => setFormData({ ...formData, followUpAt: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none" />
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-[var(--color-glass-line)] shrink-0">
                    <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto justify-center">
                      Cancel
                    </Button>
                    <Button variant="gold" size="sm" type="submit" className="w-full sm:w-auto justify-center">
                      {editingId ? "Save Changes" : "Create Lead"}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        ) : null}

          {/* Modal for Website Content Item Create / Edit */}
          {contentModal.isOpen && contentModal.section ? (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-md overflow-y-auto overscroll-contain"
              onClick={() => setContentModal((prev) => ({ ...prev, isOpen: false }))}
            >
              <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl my-auto">
                <Card glass interactive={false} className="w-full p-4 sm:p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-[var(--color-glass-line)] shadow-2xl max-h-[92vh] flex flex-col">
                <div className="flex items-center justify-between border-b border-[var(--color-glass-line)] pb-3 sm:pb-4 shrink-0">
                  <div>
                    <span className="font-mono text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-wider text-[var(--color-gold)]">
                      {contentModal.section === "usp"
                        ? "Unique Selling Proposition"
                        : contentModal.section === "team"
                        ? "Team & Network Opportunity"
                        : contentModal.section === "strategy"
                        ? "Strategy Growth Phase"
                        : contentModal.section === "how-we-work"
                        ? "How We Work Process Step"
                        : "Monitoring System Metric"}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-ink">
                      {contentModal.editingId ? "Edit Item" : "Add New Item"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContentModal((prev) => ({ ...prev, isOpen: false }))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-[color-mix(in_oklab,var(--color-ink)_8%,transparent)] hover:text-ink"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveContentItem} className="mt-4 sm:mt-5 space-y-3.5 sm:space-y-4 overflow-y-auto pr-1 no-scrollbar">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                        Index / Step # *
                      </label>
                      <input
                        type="text"
                        required
                        value={contentModal.num}
                        onChange={(e) => setContentModal({ ...contentModal, num: e.target.value })}
                        placeholder="01"
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                        {contentModal.section === "strategy" ? "Phase Name *" : "Category / Tag *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={contentModal.tag}
                        onChange={(e) => setContentModal({ ...contentModal, tag: e.target.value })}
                        placeholder={contentModal.section === "strategy" ? "Phase 01" : "e.g. Coverage"}
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                      Item Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={contentModal.title}
                      onChange={(e) => setContentModal({ ...contentModal, title: e.target.value })}
                      placeholder="e.g. Nationwide Network"
                      className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                    />
                  </div>

                  {contentModal.section === "how-we-work" ? (
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                        Step Execution Points (Enter 1 point per line) *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={contentModal.extra}
                        onChange={(e) => setContentModal({ ...contentModal, extra: e.target.value })}
                        placeholder={"Understand tech product ICP and goals\nExecute performance-aligned agreements"}
                        className="mt-1 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                      <p className="mt-1 text-[11px] text-muted">
                        Each line displays as an individual bullet point with a checkmark on the website.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                        Description / Details *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={contentModal.desc}
                        onChange={(e) => setContentModal({ ...contentModal, desc: e.target.value })}
                        placeholder="Detailed explanation of this capability or opportunity..."
                        className="mt-1 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                    </div>
                  )}

                  {contentModal.section === "usp" ? (
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                        Key Metric / Moat Badge
                      </label>
                      <input
                        type="text"
                        value={contentModal.extra}
                        onChange={(e) => setContentModal({ ...contentModal, extra: e.target.value })}
                        placeholder="e.g. Pan-India Reach"
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                    </div>
                  ) : contentModal.section === "strategy" ? (
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                        Phase Key Deliverable
                      </label>
                      <input
                        type="text"
                        value={contentModal.extra}
                        onChange={(e) => setContentModal({ ...contentModal, extra: e.target.value })}
                        placeholder="e.g. Niche validation & Beachhead"
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                    </div>
                  ) : contentModal.section === "monitoring" ? (
                    <div>
                      <label className="block text-[12px] sm:text-[12.5px] font-semibold text-ink">
                        KPI / SLA Guarantee
                      </label>
                      <input
                        type="text"
                        value={contentModal.extra}
                        onChange={(e) => setContentModal({ ...contentModal, extra: e.target.value })}
                        placeholder="e.g. Sub-second sync"
                        className="mt-1 h-10 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-[13px] sm:text-[13.5px] text-ink focus:border-[var(--color-gold)] focus:outline-none"
                      />
                    </div>
                  ) : null}

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-[var(--color-glass-line)] shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      onClick={() => setContentModal((prev) => ({ ...prev, isOpen: false }))}
                      className="w-full sm:w-auto justify-center"
                    >
                      Cancel
                    </Button>
                    <Button variant="gold" size="sm" type="submit" className="w-full sm:w-auto justify-center">
                      <Save className="h-4 w-4 mr-1.5" />
                      {contentModal.editingId ? "Save Changes" : "Add to Live Website"}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        ) : null}
        </Container>
      </section>
      </AdminWorkspace>
    );
  }

  // Login Screen - Professional Premium Design
  if (authChecking) return <div className="flex min-h-[100svh] items-center justify-center bg-black px-5 text-center text-sm text-muted">Checking admin session…</div>;

  return (
    <section className="admin-login-page flex min-h-[100svh] flex-col bg-black px-5 pt-8 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-10">
      <div className="flex flex-1 items-center justify-center py-8">
      <Container className="w-full max-w-[430px] px-0">
        <div className="admin-login-content mx-auto w-full">
          <header className="mb-8 text-center sm:mb-9">
            <img src="/logo.png" alt="VorldX Reach" className="admin-login-logo mx-auto h-auto w-40 max-w-[62vw] object-contain sm:w-48" />
            <div className="mt-5">
              <p className="text-sm text-slate-400 sm:text-[15px]">Secure Administrator Access</p>
            </div>
          </header>

          {resetStep === "login" ? <>
          <form onSubmit={login} className="space-y-5">
            <div>
              <label htmlFor="admin-id" className="block text-[13px] font-medium text-slate-200">Admin ID or Email</label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-slate-500 transition-colors peer-focus:text-sky-400" />
                <input id="admin-id" name="id" type="text" required autoComplete="username" placeholder="Enter your Admin ID or Email" value={values.id} onChange={(e) => { setValues((curr) => ({ ...curr, id: e.target.value })); setError(""); }} className="peer h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-[15px] text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-sky-500/70 focus:bg-white/[0.055] focus:ring-4 focus:ring-sky-500/10" />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-[13px] font-medium text-slate-200">Password</label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-slate-500" />
                <input id="admin-password" name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password" value={values.password} onChange={(e) => { setValues((curr) => ({ ...curr, password: e.target.value })); setError(""); }} className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-12 text-[15px] text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-amber-400/70 focus:bg-white/[0.055] focus:ring-4 focus:ring-amber-400/10" />
                <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 text-right"><button type="button" onClick={() => { setResetEmail(values.id.includes("@") ? values.id : ""); setResetStep("email"); setResetError(""); setResetNotice(""); }} className="text-xs font-medium text-sky-300 transition hover:text-sky-200 focus-visible:outline-none focus-visible:underline">Forgot Password?</button></div>
            </div>

            {error ? <div role="alert" className="admin-login-error flex items-start gap-2.5 rounded-xl border border-rose-500/20 bg-rose-950/35 px-3.5 py-3 text-[13px] leading-5 text-rose-300"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" /><span className="break-words">{error}</span></div> : null}

            <div className="pt-1">
              <Button type="submit" disabled={isLoggingIn} aria-busy={isLoggingIn} className="admin-login-submit mx-auto flex h-11 w-full max-w-[340px] items-center justify-center rounded-xl border-0 text-[13px] font-semibold text-[#080a0d] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_-12px_rgba(22,133,232,.65)] active:translate-y-0 active:scale-[.99] disabled:cursor-wait disabled:opacity-75 sm:h-12">
                {isLoggingIn ? "Signing in" : "Sign in"}
              </Button>
            </div>
          </form>
          </> : <div className="space-y-5">
            <button type="button" onClick={() => { setResetStep("login"); setResetError(""); setResetNotice(""); }} className="text-xs font-medium text-sky-300 hover:text-sky-200">← Back to Login</button>
            <div><h1 className="text-xl font-semibold text-white">{resetStep === "email" ? "Reset your password" : resetStep === "otp" ? "Verify your email" : resetStep === "password" ? "Create a new password" : "Password reset complete"}</h1><p className="mt-2 text-sm leading-6 text-slate-400">{resetStep === "email" ? "Enter the email registered to your Admin account." : resetStep === "otp" ? `Enter the six-digit code sent to ${resetEmail}.` : resetStep === "password" ? "Choose a strong password for your Admin account." : "Your password has been updated. You can now sign in."}</p></div>
            {resetNotice ? <p role="status" className="rounded-xl border border-sky-500/20 bg-sky-950/30 px-3.5 py-3 text-sm text-sky-200">{resetNotice}</p> : null}
            {resetError ? <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-950/35 px-3.5 py-3 text-sm text-rose-300">{resetError}</p> : null}
            {resetStep === "email" ? <form onSubmit={requestReset} className="space-y-4"><label className="block text-[13px] font-medium text-slate-200" htmlFor="reset-email">Registered email</label><input id="reset-email" type="email" required autoComplete="email" value={resetEmail} onChange={event => setResetEmail(event.target.value)} placeholder="you@example.com" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-white outline-none focus:border-sky-500/70"/><Button type="submit" disabled={resetBusy} aria-busy={resetBusy} className="w-full">{resetBusy ? "Sending code" : "Send verification code"}</Button></form> : null}
            {resetStep === "otp" ? <><form onSubmit={verifyResetOtp} className="space-y-4"><label className="block text-[13px] font-medium text-slate-200" htmlFor="reset-otp">6-digit verification code</label><input id="reset-otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={resetOtp} onChange={event => setResetOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-center font-mono text-xl tracking-[0.35em] text-white outline-none focus:border-sky-500/70"/><Button type="submit" disabled={resetBusy || resetOtp.length !== 6} aria-busy={resetBusy} className="w-full">{resetBusy ? "Checking code" : "Verify code"}</Button></form><button type="button" disabled={resetBusy || resendCooldown > 0} onClick={event => { void requestReset(event as unknown as FormEvent<HTMLFormElement>); }} className="w-full text-center text-sm text-sky-300 disabled:text-slate-600">{resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : "Resend verification code"}</button></> : null}
            {resetStep === "password" ? <form onSubmit={completePasswordReset} className="space-y-4"><div><label className="block text-[13px] font-medium text-slate-200" htmlFor="new-admin-password">New password</label><div className="relative mt-1.5"><input id="new-admin-password" type={showResetPassword ? "text" : "password"} autoComplete="new-password" required value={resetPassword} onChange={event => setResetPassword(event.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 pr-12 text-white outline-none focus:border-sky-500/70"/><button type="button" onClick={() => setShowResetPassword(value => !value)} aria-label={showResetPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showResetPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}</button></div><p className="mt-2 text-xs text-slate-500">At least 14 characters with uppercase, lowercase, a number, and a symbol.</p><p className="mt-1 text-xs text-slate-400">{resetPassword.length >= 14 && /[a-z]/.test(resetPassword) && /[A-Z]/.test(resetPassword) && /\d/.test(resetPassword) && /[^A-Za-z0-9]/.test(resetPassword) ? "Password meets the requirements." : "Password does not meet all requirements yet."}</p></div><div><label className="block text-[13px] font-medium text-slate-200" htmlFor="confirm-admin-password">Confirm new password</label><input id="confirm-admin-password" type={showResetPassword ? "text" : "password"} autoComplete="new-password" required value={resetPasswordConfirm} onChange={event => setResetPasswordConfirm(event.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-white outline-none focus:border-sky-500/70"/></div><Button type="submit" disabled={resetBusy || !resetToken} aria-busy={resetBusy} className="w-full">{resetBusy ? "Updating password" : "Reset password"}</Button></form> : null}
            {resetStep === "success" ? <div className="space-y-4"><p role="status" className="text-sm text-emerald-300">Password reset successfully.</p><Button type="button" onClick={() => { setResetStep("login"); setResetError(""); setResetNotice(""); setValues({ id: resetEmail, password: "" }); }}>Return to Admin Login</Button></div> : null}
          </div>}
        </div>
      </Container>
      </div>
      <footer className="w-full pb-1 pt-4 text-center text-[11px] text-slate-600 sm:text-xs">
        © {new Date().getFullYear()} VorldX Reach. All rights reserved.
      </footer>
    </section>
  );
}

