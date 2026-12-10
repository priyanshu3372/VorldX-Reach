import type { LucideIcon } from "lucide-react";
import {
  ChartColumn,
  CalendarClock,
  Funnel,
  Megaphone,
  MousePointerClick,
  Repeat2,
  Route,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

/* ------------------------------------------------------------------ *
 * FEATURE MODULES — five connected areas, one per URL section anchor
 * ------------------------------------------------------------------ */

export type Feature = {
  id: string;
  name: string;
  icon: LucideIcon;
  searchIntent: string;
  lead: string;
  summary: string;
  who: string[];
  capabilities: { title: string; body: string; icon: LucideIcon }[];
  benefits: { title: string; body: string }[];
  useCase: string;
  /** Representative objects a team sees inside the module (sample records). */
  objects: { label: string; value: string; note: string }[];
};

export const FEATURES: Feature[] = [
  {
    id: "lead-generation",
    name: "Lead Generation",
    icon: MousePointerClick,
    searchIntent: "lead generation platform / lead capture and routing software",
    lead: "Capture every inquiry once, then never lose it again.",
    summary:
      "Lead generation in VorldX Reach is the intake layer: form, referral, marketplace, event or outbound reply submissions land in one queue, get enriched with source data, are de-duplicated against existing records, and are routed to the right owner with an SLA clock attached.",
    who: ["SDR / BDR teams", "Growth and performance marketers", "Founders selling directly", "Import / reseller networks"],
    capabilities: [
      {
        title: "Structured capture",
        body: "Every lead carries source, campaign, intent signals, budget range and the first-message snippet, so the owner can open with context instead of a greeting.",
        icon: Funnel,
      },
      {
        title: "Duplicate guard",
        body: "Matching on email, phone or company domain surfaces the existing record and its history before a second owner starts a parallel conversation.",
        icon: ShieldCheck,
      },
      {
        title: "Round-robin with capacity",
        body: "Routing respects who is online, current open-lead load and product line, and escalates an unassigned lead if the first owner does not act.",
        icon: Route,
      },
    ],
    benefits: [
      { title: "Faster first response", body: "Assigned-with-SLA beats first-touch-then-forgotten; the queue shows what is about to breach before it does." },
      { title: "Fair, visible coverage", body: "Nobody quietly sits on a big inquiry while a colleague chases stale ones." },
      { title: "Cleaner data at entry", body: "Required fields and validation happen at capture, so reporting downstream does not need to be guessed." },
    ],
    useCase:
      "A campaign runs for two weeks and produces 412 inquiries from three channels. The team filters to the 96 records that selected 'ready to buy this quarter', routes them by region and product line, and every other record enters a nurture follow-up plan instead of a forgotten CSV.",
    objects: [
      { label: "New today", value: "18", note: "Sample intake volume across 4 sources" },
      { label: "Median first touch", value: "24m", note: "Target set per source, tracked from creation" },
      { label: "Duplicates held", value: "3", note: "Matched to an existing company record" },
    ],
  },
  {
    id: "sales-pipeline",
    name: "Sales Pipeline Management",
    icon: Target,
    searchIntent: "sales pipeline management / pipeline tracking software",
    lead: "A deal is a sequence of decisions, not a row in a sheet.",
    summary:
      "The pipeline board models your actual selling motion — stages, entry and exit criteria, expected duration and probability — and then keeps every open deal honest against it. Ageing, stalled stages, missing next actions and forecast buckets are visible per rep and per team.",
    who: ["Account executives", "Sales managers and VPs", "RevOps owners", "Founders carrying quota"],
    capabilities: [
      {
        title: "Stages with exit rules",
        body: "A stage can require a scheduled demo, a named decision maker or a confirmed budget before a deal can advance, so '90% likely' means the same thing for everyone.",
        icon: Route,
      },
      {
        title: "Stall detection",
        body: "Deals that outlive the stage's expected duration surface in an exception list, ordered by value at risk rather than by creation date.",
        icon: CalendarClock,
      },
      {
        title: "Weighted forecast",
        body: "Stage probability × deal value, bucketed by expected close month, with a committed / best-case split kept separate from the pipeline total.",
        icon: TrendingUp,
      },
    ],
    benefits: [
      { title: "Forecasts you can defend", body: "Each number traces back to stage rules and last activity, so review meetings argue about reality, not about spreadsheets." },
      { title: "Earlier intervention", body: "Stalled high-value deals appear days before the quarter, not after the miss." },
      { title: "Consistent handoffs", body: "Managers see the same next action the rep committed to, with a date attached." },
    ],
    useCase:
      "In the sample preview below, two deals worth ₹18.4L have been in 'Proposal sent' for more than the 6-day stage target. They surface in the stall list automatically with the last follow-up date, so the manager coaches the next step instead of asking 'what happened to this one?'.",
    objects: [
      { label: "Open pipeline", value: "₹1.42Cr", note: "Sample — 48 open deals across 5 stages" },
      { label: "Weighted forecast", value: "₹46.8L", note: "Sample — next 60 days, probability adjusted" },
      { label: "Stalled > target", value: "7", note: "Sample — ordered by value at risk" },
    ],
  },
  {
    id: "marketing-campaigns",
    name: "Marketing Campaign Management",
    icon: Megaphone,
    searchIntent: "marketing campaign management / campaign analytics software",
    lead: "Spend, leads and revenue in the same conversation.",
    summary:
      "Campaigns in VorldX Reach are first-class objects: a plan with an audience, an offer, a channel, a date range and a budget. Every lead carries the campaign that produced it, so performance is read as cost per qualified lead and pipeline influence rather than as clicks alone.",
    who: ["Performance marketers", "Brand and content leads", "Agencies reporting to clients", "Growth owners accountable for pipeline"],
    capabilities: [
      {
        title: "Plan → flight → review",
        body: "Objectives, offer, audiences and creative notes live with the campaign; the review shows leads by stage and revenue reached, not just signups.",
        icon: CalendarClock,
      },
      {
        title: "Source attribution",
        body: "Lead source, medium and campaign are stored on the record, so a channel's quality can be compared against its cost.",
        icon: Funnel,
      },
      {
        title: "Nurture plans",
        body: "Leads not ready to buy are enrolled in a follow-up cadence tied to the campaign, keeping them warm without spamming the pipeline.",
        icon: Repeat2,
      },
    ],
    benefits: [
      { title: "Cut the leaky channel", body: "Cost per qualified lead exposes a channel that is cheap per click and expensive per opportunity." },
      { title: "Better briefs", body: "Winning offer + audience combinations are visible in the review log and reusable next flight." },
      { title: "Client-ready reporting", body: "Agency teams export a campaign view that ties activity to pipeline without building a deck from four tools." },
    ],
    useCase:
      "A 'Q3 Enterprise Retargeting' flight is compared against 'Category Search — Core'. Search delivers a higher cost per lead but three times the qualified-to-opportunity conversion, so the plan shifts budget mid-flight with the evidence already on screen.",
    objects: [
      { label: "Active flights", value: "4", note: "Sample — 2 lead-gen, 1 nurture, 1 launch" },
      { label: "Cost per qualified lead", value: "₹640", note: "Sample — blended across paid channels" },
      { label: "Pipeline influenced", value: "₹38.2L", note: "Sample — leads that reached stage 2+" },
    ],
  },
  {
    id: "follow-up",
    name: "Follow-up Management",
    icon: Repeat2,
    searchIntent: "sales follow-up management / lead follow-up reminders",
    lead: "Most deals die in the gap after the second message.",
    summary:
      "Follow-up management turns 'keep an eye on this' into a dated, owned action. Cadences define the sequence (day 0 call, day 1 email, day 4 value note, day 12 breakup), the queue shows today's work, and nothing closes silently — an unanswered lead ends in a recorded outcome, not in a pause.",
    who: ["SDRs working high volume", "AEs with long cycles", "Operations owners enforcing SLA", "Support teams handing back to sales"],
    capabilities: [
      {
        title: "Cadence templates",
        body: "Reusable step sequences per lead type, with suggested messaging placeholders that pull the lead's source and stated need.",
        icon: Repeat2,
      },
      {
        title: "Today queue",
        body: "One list per person: overdue, due now and scheduled later, sorted by likelihood to convert rather than by age.",
        icon: CalendarClock,
      },
      {
        title: "Closed-loop outcomes",
        body: "Every cadence ends with a reason code — not now, not a fit, budget lost, won, competitor chosen — which feeds analytics directly.",
        icon: ShieldCheck,
      },
    ],
    benefits: [
      { title: "No silent leakage", body: "Unworked leads are impossible to hide because a lead without a next action is itself an exception." },
      { title: "Coaching surface", body: "Managers see cadence completion by rep, which is a far better input than activity counts alone." },
      { title: "Recoverable 'not nows'", body: "Dated re-activation beats a permanent loss for the 30–40% of leads that simply were not ready." },
    ],
    useCase:
      "The sample queue shows 12 due follow-ups for one rep: 4 overdue, 5 due now, 3 scheduled. Two overdue records belong to leads who asked for a July re-check, so the manager nudges the booking rather than re-qualifying from scratch.",
    objects: [
      { label: "Due today", value: "12", note: "Sample — one rep's queue" },
      { label: "Cadence completion", value: "81%", note: "Sample — team, last 14 days" },
      { label: "Re-activated", value: "9", note: "Sample — 'not now' leads with a booked re-check" },
    ],
  },
  {
    id: "analytics",
    name: "Performance Analytics",
    icon: ChartColumn,
    searchIntent: "sales performance analytics / sales reporting dashboard",
    lead: "Read the funnel, not the vibe.",
    summary:
      "Analytics in VorldX Reach is built from the same records as the work: leads, activities, stage movements, campaign costs and outcomes. That means conversion by source, stage velocity, win reasons, rep coverage and forecast accuracy all update as the team works — no weekly export-and-glue ritual.",
    who: ["Sales managers and VPs", "RevOps and BI owners", "Founders on a small team", "Marketing leads accountable for pipeline"],
    capabilities: [
      {
        title: "Funnel by source",
        body: "Lead → qualified → opportunity → won, split by channel, so quality comparisons are impossible to argue away.",
        icon: Funnel,
      },
      {
        title: "Velocity and ageing",
        body: "Median days in stage and time-to-close trends show whether process changes actually shortened the cycle.",
        icon: TrendingUp,
      },
      {
        title: "Rep scorecards",
        body: "Coverage, cadence completion, conversion and win reason per person — built for coaching conversations, not leaderboards for their own sake.",
        icon: Users,
      },
    ],
    benefits: [
      { title: "Decisions on one screen", body: "Budget, headcount and process changes get a shared reference point." },
      { title: "Root cause, not symptom", body: "Loss reasons and stage drop-off sit together, so 'conversion dropped' becomes 'proposal stage lost on price with three competitors'." },
      { title: "Trust in the number", body: "Definitions are documented next to the metric, which is what makes a dashboard get used." },
    ],
    useCase:
      "A manager notices week-41 conversion fell while lead volume rose. The source split shows a new marketplace feed with high volume and no qualified records; the plan becomes a qualification question, not a 'sell harder' directive.",
    objects: [
      { label: "Lead → won", value: "6.1%", note: "Sample — trailing 8 weeks" },
      { label: "Median cycle", value: "23d", note: "Sample — qualified to closed" },
      { label: "Forecast accuracy", value: "92%", note: "Sample — last 4 quarters, committed only" },
    ],
  },
];

/* ------------------------------------------------------------------ *
 * HOME: leak points, benefits, motion marquee
 * ------------------------------------------------------------------ */

export const LEAK_POINTS = [
  {
    n: "01",
    title: "The untracked inquiry",
    body: "It arrives in an inbox, a DM and a spreadsheet at once. Whoever notices first replies; nobody owns the outcome.",
    icon: Sparkles,
  },
  {
    n: "02",
    title: "The stalled follow-up",
    body: "Two messages of goodwill, then silence. The lead was warm — the process simply ended.",
    icon: Repeat2,
  },
  {
    n: "03",
    title: "The invisible campaign",
    body: "Marketing reports on clicks while sales complains about quality. Neither view contains the other's number.",
    icon: Megaphone,
  },
  {
    n: "04",
    title: "The gut-feel forecast",
    body: "The quarter is called from memory, so the plan built on top of it inherits the guess.",
    icon: TrendingUp,
  },
];

export const BENEFITS = [
  {
    title: "One record per lead, end to end",
    body: "Capture, owner, cadence, stage, campaign, outcome. The same object travels through every module instead of being retyped into four tools.",
    icon: Route,
  },
  {
    title: "Exceptions surface on their own",
    body: "Unassigned leads, stalled deals, overdue follow-ups and unreported losses appear as lists to work, not as a report someone has to remember to open.",
    icon: CalendarClock,
  },
  {
    title: "Marketing and sales read one funnel",
    body: "Cost per qualified lead and pipeline influenced sit next to conversion by source, so budget conversations start from agreed numbers.",
    icon: ChartColumn,
  },
  {
    title: "Coaching built into the review",
    body: "Coverage and cadence completion per rep make the weekly meeting about the next action on a specific deal, not about self-reported status.",
    icon: Users,
  },
  {
    title: "Light enough for a team of three",
    body: "No admin, no integration backlog, no six-week rollout. Start with the lead queue and one pipeline; add analytics when the data exists.",
    icon: Target,
  },
];

export const MARQUEE = [
  "Lead capture & routing",
  "Pipeline stages with exit rules",
  "Campaign cost per qualified lead",
  "Dated follow-up cadences",
  "Weighted forecast",
  "Stall + exception lists",
  "Funnel conversion by source",
  "Rep scorecards",
  "Loss reason coding",
  "Sample-data dashboard",
];

/* ------------------------------------------------------------------ *
 * SOLUTIONS — job to be done (deliberately not a restatement of features)
 * ------------------------------------------------------------------ */

export type Solution = {
  id: string;
  title: string;
  audience: string;
  icon: LucideIcon;
  problem: string;
  approach: string[];
  signals: { label: string; value: string }[];
  modules: string[];
};

export const SOLUTIONS: Solution[] = [
  {
    id: "outbound-sales",
    title: "Outbound sales teams carrying a quota",
    audience: "SDR + AE pods, 3–40 sellers",
    icon: Target,
    problem:
      "Volume is the constraint. A hundred conversations a week is only an asset if every one has a next dated action, and it becomes a liability the moment two reps work the same account.",
    approach: [
      "Assignment with capacity rules and an SLA clock, so ownership is decided at intake rather than by whoever is fastest.",
      "Cadences with a mandatory outcome code, so 'no reply' becomes data instead of a paused record.",
      "Exception lists (unassigned, overdue, duplicate-risk) reviewed at the start of the daily standup.",
    ],
    signals: [
      { label: "Watch weekly", value: "Cadence completion, first-touch median, outcomes recorded" },
      { label: "Expect", value: "Fewer unworked leads; more reliable coverage per rep" },
    ],
    modules: ["Lead Generation", "Follow-up Management", "Sales Pipeline Management"],
  },
  {
    id: "marketing-team",
    title: "Marketing teams accountable for pipeline",
    audience: "In-house growth pods and demand gen leads",
    icon: Megaphone,
    problem:
      "The team is measured on opportunities, but reporting stops at the form fill. Channel quality stays invisible until the sales team complains.",
    approach: [
      "Campaign objects that hold budget, flight dates, offer and audience in the same place as the leads they produced.",
      "Cost per qualified lead and stage-2+ conversion by channel, refreshed as sales marks records.",
      "Nurture enrolment for the not-ready majority, keeping them attributed to the campaign that created them.",
    ],
    signals: [
      { label: "Watch monthly", value: "Qualified-cost trend, pipeline influenced, nurture re-activation rate" },
      { label: "Expect", value: "Budget shifts justified with shared numbers" },
    ],
    modules: ["Marketing Campaign Management", "Performance Analytics", "Lead Generation"],
  },
  {
    id: "founders",
    title: "Founders and owners selling directly",
    audience: "1–5 seller teams, high-value deals",
    icon: Sparkles,
    problem:
      "The founder is the SDR, the AE and the ops team. Deals live in memory and chat history, and the follow-up that wins the account is the one that gets dropped when a busier week arrives.",
    approach: [
      "A single queue: today's follow-ups first, then new inquiries — no view switching.",
      "Notes with outcomes so a pause does not erase the context of a six-month conversation.",
      "A simple pipeline and a revenue chart that can be read before the morning coffee.",
    ],
    signals: [
      { label: "Watch daily", value: "Due queue, open deals with next action, cash-relevant closes" },
      { label: "Expect", value: "Nothing relies on the founder's memory" },
    ],
    modules: ["Lead Generation", "Follow-up Management", "Performance Analytics"],
  },
  {
    id: "agencies",
    title: "Agencies running client pipelines",
    audience: "Lead-gen and growth agencies, multi-account",
    icon: ChartColumn,
    problem:
      "Every client expects a clean monthly report tying spend to qualified opportunities, and each account's process is slightly different — so the reporting is the job.",
    approach: [
      "Per-account campaign records with cost, flight and lead quality in one review view.",
      "Consistent stage definitions per account so handover between account managers does not lose the plot.",
      "Exportable review views that a client can read without a walkthrough.",
    ],
    signals: [
      { label: "Watch monthly", value: "Cost per qualified lead, pipeline influenced, loss reasons by account" },
      { label: "Expect", value: "Reporting time per account drops sharply" },
    ],
    modules: ["Marketing Campaign Management", "Performance Analytics", "Sales Pipeline Management"],
  },
  {
    id: "revops",
    title: "Operations owners standardising process",
    audience: "RevOps, sales enablement, ops managers",
    icon: Route,
    problem:
      "The strategy is agreed; the execution differs by person. Nobody can prove the process is followed, so change decisions land on anecdotes.",
    approach: [
      "Stage entry/exit criteria as data — a deal cannot advance past an unmet requirement.",
      "Coverage and cadence metrics per rep as the compliance measure, replacing self-reported status.",
      "Forecast accuracy tracked against outcomes to show where definitions drift.",
    ],
    signals: [
      { label: "Watch quarterly", value: "Stage velocity, definition adherence, forecast accuracy vs actual" },
      { label: "Expect", value: "Process change with a measurable baseline" },
    ],
    modules: ["Sales Pipeline Management", "Performance Analytics", "Follow-up Management"],
  },
];

export const NOT_FIT = [
  "Teams wanting a full ERP, accounting or inventory suite — VorldX Reach does not replace those.",
  "Anyone looking for a guaranteed lead volume or an outbound agency service. The software organises demand; it does not create it for you.",
  "Enterprises needing bespoke on-premise deployment and deep custom object modelling as a day-one requirement.",
];

/* ------------------------------------------------------------------ *
 * HOME FAQ — honest, product + demo scope
 * ------------------------------------------------------------------ */

export const FAQS = [
  {
    q: "How does B2B sales outsourcing in India work with VorldX Reach?",
    a: "B2B sales outsourcing in India with VorldX Reach pairs SaaS, software, and hardware companies with a trained pan-India sales network and unified lead management platform. Our SDR and field reps handle outbound prospecting, appointment setting, product demos, and follow-ups across metro and tier-2 cities without fixed hiring overhead.",
  },
  {
    q: "How does a commission-based B2B sales model work for tech startups?",
    a: "Under VorldX Reach's performance-aligned commercial model, tech startups avoid heavy fixed payroll, recruiting costs, and slow ramp-up cycles. Dedicated SDRs and regional sales partners execute buyer outreach and product demonstrations while every qualified lead, meeting, and closed deal is tracked transparently in the CRM.",
  },
  {
    q: "What is included in VorldX Reach's B2B lead generation and CRM platform?",
    a: "VorldX Reach connects five core revenue modules in one workspace: B2B Lead Generation, Sales Pipeline Management, Marketing Campaign Management, Follow-up Management, and Performance Analytics. Founders and sales leaders track cost per qualified lead, rep follow-up SLAs, stage conversion rates, and deal velocity from a single record.",
  },
  {
    q: "What is the ABCDE sales structure and go-to-market framework?",
    a: "The ABCDE sales structure is VorldX Reach's five-pillar operating framework covering Administration, Business, Creation, Doing, and Earning. It aligns territory governance, SaaS go-to-market positioning, daily outbound execution, and performance-linked partner incentives so technology companies scale B2B sales predictably across multiple Indian regions.",
  },
  {
    q: "Can VorldX Reach customize pipeline stages for our SaaS or enterprise sales process?",
    a: "Yes. Pipeline stages, qualification rules, follow-up cadences, and demo handoff workflows are configured around your exact buyer journey—whether you sell B2B SaaS, custom software, or enterprise hardware—ensuring your internal leadership and external sales network operate from one shared pipeline.",
  },
  {
    q: "How do I book a walkthrough or apply to join the B2B sales partner network?",
    a: "Companies can submit their product and expansion goals on the Book Demo or Contact page to schedule a tailored pipeline and execution walkthrough. Experienced B2B sales professionals and SDRs can explore open roles on Careers or apply directly through the Join Us network registration page.",
  },
];

/* ------------------------------------------------------------------ *
 * ABOUT — vision, mission, principles
 * ------------------------------------------------------------------ */

export const PRINCIPLES = [
  {
    title: "Show the work, not just the state",
    body: "A record is only useful if you can see why it moved: who touched it, what was promised and what date was attached.",
  },
  {
    title: "Exceptions before dashboards",
    body: "Software should interrupt for the unworked lead and the stalled deal first, and let the summary chart wait until the weekly review.",
  },
  {
    title: "No invented certainty",
    body: "Definitions sit next to metrics, sample data is labelled as sample data, and a forecast is presented as a range with its assumptions.",
  },
  {
    title: "Small teams first, depth later",
    body: "A three-person team should get value on day one from a queue and a board; the analytics depth should reward them as volume grows.",
  },
];
