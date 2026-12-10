/**
 * SAMPLE DATA — invented for the product preview only.
 * These figures are NOT customer results, benchmarks or performance claims.
 * Every consumer of this module must display the "Sample data" badge.
 */

export type Kpi = {
  id: string;
  label: string;
  value: string;
  unit?: string;
  delta: number;
  deltaLabel: string;
  hint: string;
  spark: number[];
};

export const KPIS: Kpi[] = [
  {
    id: "leads",
    label: "New leads · 30d",
    value: "1,284",
    delta: 12.4,
    deltaLabel: "vs prior 30d",
    hint: "Across 4 intake sources, after duplicate hold",
    spark: [26, 31, 28, 36, 33, 41, 45, 43, 52, 49, 58, 63],
  },
  {
    id: "mql",
    label: "Qualified rate",
    value: "34.2",
    unit: "%",
    delta: 3.1,
    deltaLabel: "vs prior 30d",
    hint: "Leads marked qualified ÷ leads worked",
    spark: [30, 28, 31, 29, 33, 32, 34, 31, 35, 34, 36, 34],
  },
  {
    id: "pipeline",
    label: "Open pipeline",
    value: "₹1.42",
    unit: "Cr",
    delta: 8.7,
    deltaLabel: "vs last week",
    hint: "48 open deals, stage-weighted value shown separately",
    spark: [92, 96, 90, 101, 108, 104, 112, 119, 116, 125, 131, 142],
  },
  {
    id: "win",
    label: "Win rate · QTD",
    value: "22.6",
    unit: "%",
    delta: -1.8,
    deltaLabel: "vs prior quarter",
    hint: "Closed won ÷ closed outcomes with a reason code",
    spark: [26, 25, 27, 24, 25, 23, 24, 22, 23, 21, 22, 23],
  },
  {
    id: "response",
    label: "Median first touch",
    value: "24",
    unit: "min",
    delta: -31.2,
    deltaLabel: "faster is better",
    hint: "Lead created → first logged outbound action",
    spark: [48, 44, 45, 39, 41, 36, 34, 33, 30, 28, 26, 24],
  },
  {
    id: "revenue",
    label: "Revenue won · 30d",
    value: "₹38.6",
    unit: "L",
    delta: 15.2,
    deltaLabel: "vs prior 30d",
    hint: "Signed value only, excludes verbal commitments",
    spark: [18, 22, 20, 26, 24, 29, 31, 27, 34, 33, 36, 39],
  },
];

export type Lead = {
  id: string;
  name: string;
  company: string;
  source: "Organic search" | "Paid search" | "Referral" | "Marketplace" | "Event";
  campaign: string;
  value: number;
  stage: "New" | "Contacted" | "Qualified" | "Proposal" | "Negotiation" | "Won" | "Lost";
  owner: string;
  nextAction: string;
  due: "Overdue" | "Today" | "Tomorrow" | "This week" | "Later" | "None";
  followUpAt?: string;
  score: number;
  ageDays: number;
};

export const LEADS: Lead[] = [
  { id: "VX-2481", name: "Ananya Rao", company: "Northwind Textiles", source: "Paid search", campaign: "Q3 Retargeting · Tier-1", value: 620000, stage: "Proposal", owner: "R. Menon", nextAction: "Send revised quote", due: "Overdue", score: 88, ageDays: 11 },
  { id: "VX-2478", name: "Vikram Shah", company: "Kalyani Metals", source: "Referral", campaign: "Partner intro · Aug", value: 1140000, stage: "Negotiation", owner: "D. Iyer", nextAction: "Legal review call", due: "Today", score: 94, ageDays: 19 },
  { id: "VX-2475", name: "Sara Qureshi", company: "Bluewave Logistics", source: "Organic search", campaign: "—", value: 380000, stage: "Qualified", owner: "R. Menon", nextAction: "Book product walkthrough", due: "Today", score: 71, ageDays: 4 },
  { id: "VX-2470", name: "Tarun Mehta", company: "Orchid Foods", source: "Marketplace", campaign: "Marketplace feed · July", value: 210000, stage: "Contacted", owner: "P. Nair", nextAction: "Discovery call", due: "Tomorrow", score: 44, ageDays: 2 },
  { id: "VX-2468", name: "Neha Kulkarni", company: "Vertex Robotics", source: "Event", campaign: "Auto Expo · booth", value: 890000, stage: "Qualified", owner: "S. Bose", nextAction: "Share case note", due: "This week", score: 67, ageDays: 8 },
  { id: "VX-2461", name: "Imran Sheikh", company: "Deccan Ceramics", source: "Paid search", campaign: "Category Search · Core", value: 460000, stage: "Proposal", owner: "D. Iyer", nextAction: "Follow up on proposal", due: "Overdue", score: 79, ageDays: 21 },
  { id: "VX-2458", name: "Priya Menon", company: "Harbour Marine", source: "Organic search", campaign: "—", value: 305000, stage: "New", owner: "Unassigned", nextAction: "Assign owner", due: "Today", score: 52, ageDays: 0 },
  { id: "VX-2452", name: "Rahul Verma", company: "Sable Interiors", source: "Referral", campaign: "Partner intro · Aug", value: 725000, stage: "Won", owner: "P. Nair", nextAction: "Handover to onboarding", due: "None", score: 96, ageDays: 26 },
  { id: "VX-2449", name: "Divya Nair", company: "Lumen Electricals", source: "Paid search", campaign: "Q3 Retargeting · Tier-1", value: 180000, stage: "Lost", owner: "S. Bose", nextAction: "Re-check in Q4", due: "None", score: 38, ageDays: 33 },
  { id: "VX-2445", name: "Arjun Pillai", company: "Cedarpack Boxes", source: "Marketplace", campaign: "Marketplace feed · July", value: 240000, stage: "Contacted", owner: "R. Menon", nextAction: "Qualify budget", due: "Tomorrow", score: 49, ageDays: 5 },
  { id: "VX-2440", name: "Farah Khan", company: "Mist Wellness", source: "Organic search", campaign: "—", value: 515000, stage: "Qualified", owner: "D. Iyer", nextAction: "Send ROI worksheet", due: "This week", score: 74, ageDays: 6 },
  { id: "VX-2436", name: "Rohan Das", company: "Aster Chemicals", source: "Event", campaign: "Auto Expo · booth", value: 660000, stage: "New", owner: "P. Nair", nextAction: "First touch call", due: "Today", score: 58, ageDays: 1 },
];

export type Stage = { name: string; count: number; value: number; targetDays: number; prob: number };

export const PIPELINE: Stage[] = [
  { name: "New enquiry", count: 14, value: 3_150_000, targetDays: 2, prob: 10 },
  { name: "Contacted", count: 11, value: 2_860_000, targetDays: 4, prob: 25 },
  { name: "Qualified", count: 9, value: 4_120_000, targetDays: 6, prob: 45 },
  { name: "Proposal", count: 8, value: 3_480_000, targetDays: 6, prob: 65 },
  { name: "Negotiation", count: 6, value: 2_790_000, targetDays: 9, prob: 85 },
];

export const TREND = [
  { week: "W32", leads: 82, qualified: 26, won: 5, revenue: 720 },
  { week: "W33", leads: 91, qualified: 31, won: 6, revenue: 810 },
  { week: "W34", leads: 78, qualified: 24, won: 4, revenue: 640 },
  { week: "W35", leads: 96, qualified: 35, won: 7, revenue: 980 },
  { week: "W36", leads: 104, qualified: 38, won: 8, revenue: 1120 },
  { week: "W37", leads: 99, qualified: 33, won: 6, revenue: 940 },
  { week: "W38", leads: 118, qualified: 44, won: 9, revenue: 1260 },
  { week: "W39", leads: 112, qualified: 41, won: 8, revenue: 1180 },
  { week: "W40", leads: 131, qualified: 49, won: 11, revenue: 1420 },
  { week: "W41", leads: 145, qualified: 46, won: 9, revenue: 1305 },
];

export const CHANNELS = [
  { channel: "Organic search", leads: 388, qualified: 168, cpl: 0, cost: 0, won: 26 },
  { channel: "Paid search", leads: 402, qualified: 149, cpl: 415, cost: 166800, won: 21 },
  { channel: "Referral", leads: 156, qualified: 92, cpl: 120, cost: 18720, won: 19 },
  { channel: "Marketplace", leads: 268, qualified: 41, cpl: 780, cost: 209040, won: 4 },
  { channel: "Events", leads: 70, qualified: 30, cpl: 1440, cost: 100800, won: 6 },
];

export type Rep = {
  name: string;
  role: string;
  open: number;
  due: number;
  conversion: number;
  cycle: number;
  pipeline: number;
  won: number;
  coverage: number;
};

export const REPS: Rep[] = [
  { name: "R. Menon", role: "Senior AE", open: 13, due: 4, conversion: 27.4, cycle: 19, pipeline: 4_180_000, won: 6, coverage: 92 },
  { name: "D. Iyer", role: "AE · Enterprise", open: 11, due: 2, conversion: 24.1, cycle: 26, pipeline: 4_640_000, won: 5, coverage: 88 },
  { name: "P. Nair", role: "SDR → AE", open: 9, due: 6, conversion: 18.9, cycle: 14, pipeline: 2_310_000, won: 3, coverage: 71 },
  { name: "S. Bose", role: "AE · Mid-market", open: 8, due: 3, conversion: 21.6, cycle: 22, pipeline: 2_980_000, won: 4, coverage: 84 },
  { name: "K. Reddy", role: "SDR", open: 7, due: 1, conversion: 12.2, cycle: 8, pipeline: 980_000, won: 1, coverage: 96 },
];

export const ACTIVITY = [
  { time: "09:12", who: "K. Reddy", what: "Completed day-0 call cadence", lead: "VX-2436", tone: "ok" as const },
  { time: "09:40", who: "System", what: "Duplicate held — matched to existing company", lead: "VX-2488", tone: "warn" as const },
  { time: "10:05", who: "D. Iyer", what: "Advanced to Negotiation, legal review booked", lead: "VX-2478", tone: "ok" as const },
  { time: "10:31", who: "R. Menon", what: "Revised quote sent, due date moved by 2 days", lead: "VX-2481", tone: "info" as const },
  { time: "11:02", who: "System", what: "SLA breach risk: unassigned lead over 40 minutes", lead: "VX-2458", tone: "bad" as const },
  { time: "11:26", who: "P. Nair", what: "Qualified after discovery, budget confirmed", lead: "VX-2445", tone: "ok" as const },
];

export const STALLS = [
  { lead: "VX-2461", company: "Deccan Ceramics", stage: "Proposal", days: 12, target: 6, value: 460000, owner: "D. Iyer" },
  { lead: "VX-2449", company: "Lumen Electricals", stage: "Lost", days: 33, target: 0, value: 180000, owner: "S. Bose" },
  { lead: "VX-2481", company: "Northwind Textiles", stage: "Proposal", days: 11, target: 6, value: 620000, owner: "R. Menon" },
  { lead: "VX-2470", company: "Orchid Foods", stage: "Contacted", days: 2, target: 4, value: 210000, owner: "P. Nair" },
];

export const inr = (n: number) =>
  n >= 10_000_000
    ? `₹${(n / 10_000_000).toFixed(2)}Cr`
    : n >= 100_000
      ? `₹${(n / 100_000).toFixed(1)}L`
      : `₹${n.toLocaleString("en-IN")}`;
