import { useEffect, useState } from "react";

/* =========================================================================
   1. TEAM & NETWORK OPPORTUNITIES
   ========================================================================= */
export interface TeamOpportunity {
  id: string;
  num: string;
  tag: string;
  title: string;
  desc: string;
}

export const DEFAULT_OPPORTUNITIES: TeamOpportunity[] = [
  {
    id: "team-1",
    num: "01",
    tag: "Immediate Start",
    title: "Join the Company",
    desc: "Sales professionals can join the network and start working with high-growth tech clients immediately.",
  },
  {
    id: "team-2",
    num: "02",
    tag: "Enablement",
    title: "Training & Support",
    desc: "Full onboarding, consultative sales training, and 1-on-1 mentorship from industry veterans to ensure continuous success.",
  },
  {
    id: "team-3",
    num: "03",
    tag: "Expansion",
    title: "Growth Path",
    desc: "Successful sales professionals can scale fast, building and managing their own localized sales pods across their regions.",
  },
  {
    id: "team-4",
    num: "04",
    tag: "High Incentive",
    title: "Revenue Sharing",
    desc: "Team leaders earn recurring commissions from their team's sales pipeline — creating unmatched compounding incentive to grow.",
  },
  {
    id: "team-5",
    num: "05",
    tag: "Leadership",
    title: "Career Advancement",
    desc: "Direct opportunity to step up into regional manager positions, country-level directors, or equity strategic partners.",
  },
];

/* =========================================================================
   2. UNIQUE SELLING PROPOSITIONS (USP)
   ========================================================================= */
export interface UspItem {
  id: string;
  num: string;
  tag: string;
  title: string;
  desc: string;
  metric: string;
}

export const DEFAULT_USPS: UspItem[] = [
  {
    id: "usp-1",
    num: "01",
    tag: "Coverage",
    title: "Nationwide Network",
    desc: "Ensure tech products reach early adopters and enterprise clients seamlessly across 50+ major hubs and industrial zones throughout India.",
    metric: "Pan-India Reach",
  },
  {
    id: "usp-2",
    num: "02",
    tag: "Zero Risk",
    title: "Performance-Based Model",
    desc: "No hefty upfront retainer fees. Tech companies pay strictly for successful conversions, adoption milestones, and validated closed deals.",
    metric: "100% ROI Aligned",
  },
  {
    id: "usp-3",
    num: "03",
    tag: "Founder First",
    title: "Startup-Friendly Approach",
    desc: "Hyper-flexible collaboration agreements, custom pilot frameworks, and strategic positioning guidance tailored for pre-seed to Series A founders.",
    metric: "Zero Friction Entry",
  },
  {
    id: "usp-4",
    num: "04",
    tag: "Speed to Market",
    title: "Fast Market Connectivity",
    desc: "Eliminate months of hiring delays. Deploy trained, field-ready sales reps capable of pitching your product to targeted buyers within days.",
    metric: "Deploy in 7 Days",
  },
  {
    id: "usp-5",
    num: "05",
    tag: "Total Clarity",
    title: "Data-Driven Reporting",
    desc: "Full pipeline transparency with live cloud dashboards detailing call volumes, demonstration ratios, deal velocity, and audience sentiment.",
    metric: "Live 24/7 Telemetry",
  },
];

/* =========================================================================
   3. STRATEGY PLAN STEPS
   ========================================================================= */
export interface StrategyStep {
  id: string;
  num: string;
  phase: string;
  title: string;
  desc: string;
  deliverable: string;
}

export const DEFAULT_STRATEGY_STEPS: StrategyStep[] = [
  {
    id: "strat-1",
    num: "01",
    phase: "Phase 01",
    title: "Market Entry",
    desc: "Focus on a high-velocity niche tech segment (B2B SaaS, IoT, EdTech) to gain early traction, case studies, and brand credibility.",
    deliverable: "Niche validation & Beachhead",
  },
  {
    id: "strat-2",
    num: "02",
    phase: "Phase 02",
    title: "Client Acquisition",
    desc: "Targeted multi-channel outreach (curated email, LinkedIn, direct sales pods), pitching at startup incubators, and high-impact pilots.",
    deliverable: "Incubator & Founder Network",
  },
  {
    id: "strat-3",
    num: "03",
    phase: "Phase 03",
    title: "Brand Building",
    desc: "High-trust digital footprint, customer case study videos, verified ROI benchmarks, and thought leadership positioning across industry circles.",
    deliverable: "Proof of ROI & Brand Authority",
  },
  {
    id: "strat-4",
    num: "04",
    phase: "Phase 04",
    title: "Differentiation",
    desc: "Positioned uniquely as a zero-risk, performance-commission partner delivering rapid market connectivity compared to slow traditional agencies.",
    deliverable: "Zero Fixed Retainer Model",
  },
  {
    id: "strat-5",
    num: "05",
    phase: "Phase 05",
    title: "National Scaling",
    desc: "Scale across Tier-1, Tier-2, and Tier-3 Indian cities, expanding into AI tech, HealthTech, Agritech, and cross-border distribution.",
    deliverable: "Pan-India Expansion",
  },
];

/* =========================================================================
   4. HOW WE WORK (PROCESS STEPS)
   ========================================================================= */
export interface HowWeWorkStep {
  id: string;
  num: string;
  tag: string;
  title: string;
  bullets: string[];
}

export const DEFAULT_HOW_WE_WORK_STEPS: HowWeWorkStep[] = [
  {
    id: "hww-1",
    num: "01",
    tag: "Kickoff",
    title: "Client Onboarding",
    bullets: [
      "Understand the tech product value prop, ideal customer profile (ICP), and core business goals.",
      "Execute transparent, 100% performance/commission-aligned mutual agreements.",
    ],
  },
  {
    id: "hww-2",
    num: "02",
    tag: "Deployment",
    title: "Sales Strategy & Network Assignment",
    bullets: [
      "Assign vetted sales professionals across priority regions for rapid user connection.",
      "Develop localized playbooks for high-conversion market penetration and demo booking.",
    ],
  },
  {
    id: "hww-3",
    num: "03",
    tag: "Field Action",
    title: "Execution & Live Tracking",
    bullets: [
      "Sales teams actively prospect, conduct live product demonstrations, and close paid deals.",
      "Deploy cloud CRM telemetry to record follow-ups, user questions, and deal status.",
    ],
  },
  {
    id: "hww-4",
    num: "04",
    tag: "Intelligence",
    title: "Reporting & Feedback Loop",
    bullets: [
      "Provide startup founders with clear dashboards and weekly performance breakdowns.",
      "Gather ground feedback from target buyers to refine positioning and objection handling.",
    ],
  },
  {
    id: "hww-5",
    num: "05",
    tag: "Compounding",
    title: "Continuous Support & Scaling",
    bullets: [
      "Iterate conversion funnels based on validated traction and customer feedback patterns.",
      "Expand outreach across new cities, verticals, and enterprise buying segments.",
    ],
  },
];

/* =========================================================================
   5. MONITORING SYSTEM ITEMS
   ========================================================================= */
export interface MonitoringItem {
  id: string;
  num: string;
  tag: string;
  title: string;
  desc: string;
  kpi: string;
}

export const DEFAULT_MONITORING_ITEMS: MonitoringItem[] = [
  {
    id: "mon-1",
    num: "01",
    tag: "Real-time Pipeline",
    title: "CRM Tracking",
    desc: "Track leads end-to-end, follow-up timelines, sales progress, and customer interaction logs with instant sync.",
    kpi: "Sub-second sync",
  },
  {
    id: "mon-2",
    num: "02",
    tag: "Executive Analytics",
    title: "Performance Dashboards",
    desc: "Monitor closed revenue per region, product lines, individual salesperson quota fulfillment, and conversion rates.",
    kpi: "360° Regional View",
  },
  {
    id: "mon-3",
    num: "03",
    tag: "Cadence & Audits",
    title: "Regular Reporting",
    desc: "Automated weekly sprints and monthly deep-dive executive briefs shared directly with clients and leadership.",
    kpi: "Weekly & Monthly",
  },
  {
    id: "mon-4",
    num: "04",
    tag: "Agile Optimization",
    title: "Feedback Loop",
    desc: "Ground-level market feedback from field sales teams rapidly fed back to product founders to iterate pitch and feature roadmap.",
    kpi: "Continuous refinement",
  },
  {
    id: "mon-5",
    num: "05",
    tag: "North Star",
    title: "KPIs & Benchmarks",
    desc: "Sales conversion velocity, total revenue generated, geographical market coverage, and customer retention metrics.",
    kpi: "Results Guaranteed",
  },
];

/* =========================================================================
   GENERIC HELPER FOR LOCALSTORAGE STORES
   ========================================================================= */
function createStore<T extends { id: string }>(key: string, defaults: T[], eventName: string, section: string) {
  const getStored = (): T[] => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(`Failed to read ${key} from storage`, e);
    }
    return defaults;
  };

  const saveStored = (items: T[]): void => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
      window.dispatchEvent(new Event(eventName));
    } catch (e) {
      console.error(`Failed to save ${key} to storage`, e);
    }
  };

  return function useStore() {
    const [items, setItems] = useState<T[]>(() => getStored());

    useEffect(() => {
      const handler = () => setItems(getStored());
      window.addEventListener(eventName, handler);
      window.addEventListener("storage", handler);
      const base = import.meta.env.VITE_API_URL || "";
      fetch(`${base}/api/public/content/${section}`).then((r) => r.ok ? r.json() : null).then((data) => {
        if (Array.isArray(data?.item)) {
          try {
            const existing = localStorage.getItem(key), backupKey = `${key}_pre_api_backup_v1`;
            if (existing && !localStorage.getItem(backupKey)) localStorage.setItem(backupKey, existing);
          } catch (e) { console.error(`Could not preserve ${key} before server sync`, e); }
          saveStored(data.item);
        }
      }).catch(() => undefined);
      return () => {
        window.removeEventListener(eventName, handler);
        window.removeEventListener("storage", handler);
      };
    }, []);

    const addItem = (item: Omit<T, "id"> & { id?: string }) => {
      const newItem = {
        ...item,
        id: item.id || `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      } as T;
      const next = [...items, newItem];
      saveStored(next);
      setItems(next);
      return newItem;
    };

    const updateItem = (id: string, updates: Partial<T>) => {
      const next = items.map((it) => (it.id === id ? { ...it, ...updates } : it));
      saveStored(next);
      setItems(next);
    };

    const deleteItem = (id: string) => {
      const next = items.filter((it) => it.id !== id);
      saveStored(next);
      setItems(next);
    };

    const resetToDefaults = () => {
      saveStored(defaults);
      setItems(defaults);
    };

    const replaceItems = (next: T[]) => {
      saveStored(next);
      setItems(next);
    };

    return {
      items,
      addItem,
      updateItem,
      deleteItem,
      resetToDefaults,
      replaceItems,
    };
  };
}

/* =========================================================================
   EXPOSED STORE HOOKS
   ========================================================================= */
export const useTeamOpportunities = createStore<TeamOpportunity>(
  "vorldx_team_opportunities_v1",
  DEFAULT_OPPORTUNITIES,
  "vorldx_team_updated"
  ,"team"
);

export const useUspItems = createStore<UspItem>(
  "vorldx_usp_items_v1",
  DEFAULT_USPS,
  "vorldx_usp_updated",
  "usp"
);

export const useStrategySteps = createStore<StrategyStep>(
  "vorldx_strategy_steps_v1",
  DEFAULT_STRATEGY_STEPS,
  "vorldx_strategy_updated",
  "strategy"
);

export const useHowWeWorkSteps = createStore<HowWeWorkStep>(
  "vorldx_how_we_work_steps_v1",
  DEFAULT_HOW_WE_WORK_STEPS,
  "vorldx_hww_updated",
  "how-we-work"
);

export const useMonitoringItems = createStore<MonitoringItem>(
  "vorldx_monitoring_items_v1",
  DEFAULT_MONITORING_ITEMS,
  "vorldx_monitoring_updated",
  "monitoring"
);
