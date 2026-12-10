import { ArrowLeft, ArrowUpRight, Briefcase, Share2 } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Breadcrumbs, Card, Container, SectionHeading } from "@/components/ui";
import { BRAND, SITE_URL } from "@/config/site";
import { useSeo } from "@/lib/seo";
import { useEffect, useRef, useState } from "react";
import JobApplicationForm from "@/pages/JobApplicationForm";
import { shareLink } from "@/lib/shareLink";
import { findPublishedJobByParam, uniqueJobSlugFor } from "@/lib/jobSlug";
import { buildJobMetaDescription, buildJobPostingSchema } from "@/lib/jobSeo";
import NotFound from "@/pages/NotFound";

type PublishedJob = { id: string; title: string; department: string; location: string; employmentType: string; applicationMethod?: "WEBSITE" | "EXTERNAL" | "BOTH"; acceptingApplications?: boolean; compensation?: string; description: string; requirements?: string[]; applicationUrl?: string; applicationDeadline?: string; publishedAt?: string; createdAt?: string; status?: string };
const button = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#D5A51F] via-[#C49218] to-[#A9770D] px-3.5 py-1.5 text-[13px] font-semibold text-[#100E08] shadow-[0_4px_14px_rgba(196,146,24,0.13)] transition hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_18px_rgba(196,146,24,0.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]";
const secondaryButton = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-gradient-to-b from-[#151719] to-[#0B0D0F] px-3.5 py-1.5 text-[13px] font-semibold text-ink shadow-inner shadow-white/[0.03] transition hover:border-white/20 hover:from-[#1B1E20] hover:to-[#101214] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]";

export default function Career() {
  const { jobId: legacyJobId, jobSlug } = useParams();
  const jobId = jobSlug || legacyJobId;
  const location = useLocation();
  const navigate = useNavigate();
  const isApply = location.pathname.endsWith("/apply");
  const locationPathnameRef = useRef(location.pathname);
  locationPathnameRef.current = location.pathname;
  const skipCanonicalReloadRef = useRef<{ path: string; isApply: boolean; retry: number } | null>(null);
  const [jobs, setJobs] = useState<PublishedJob[]>([]), [job, setJob] = useState<PublishedJob | null>(null);
  const [resolvedSlug, setResolvedSlug] = useState("");
  const [formLimit, setFormLimit] = useState(5 * 1024 * 1024);
  const [shareStatus, setShareStatus] = useState("");
  const [missingJob, setMissingJob] = useState(false);
  const [loadError, setLoadError] = useState(""), [loading, setLoading] = useState(true), [retry, setRetry] = useState(0);
  const activeSlug = job ? uniqueJobSlugFor(job, jobs) : resolvedSlug || (jobSlug ? jobSlug.toLowerCase() : "");
  const seoPath = missingJob
    ? "/404"
    : activeSlug
      ? `/careers/${encodeURIComponent(activeSlug)}${isApply ? "/apply" : ""}`
      : "/careers";
  const seoDescription = missingJob
    ? "The page you requested does not exist on the VorldX Reach site."
    : job
      ? buildJobMetaDescription(job)
      : "Explore open sales, SDR/BDR, and tech roles at VorldX Reach. Join our growing team in Lucknow and across India to power B2B tech sales.";
  const schemaItem =
    !isApply && !missingJob && jobId && job
      ? buildJobPostingSchema(job, `${SITE_URL}${seoPath}`, BRAND.name, SITE_URL)
      : null;
  const jobPostingSchema = schemaItem ? [schemaItem] : [];
  useSeo({
    title: missingJob ? "Page not found — VorldX Reach" : jobId ? `${job?.title || "Job Details"} | VorldX Reach` : "Tech Sales & SDR Careers in India | VorldX Reach",
    description: seoDescription,
    path: seoPath,
    robots: missingJob || isApply ? "noindex, follow" : undefined,
    breadcrumbs: [{ name: "Home", url: "/" }],
    schema: jobPostingSchema,
  });

  useEffect(() => {
    const skipped = skipCanonicalReloadRef.current;
    if (skipped && skipped.path === locationPathnameRef.current && skipped.isApply === isApply && skipped.retry === retry) {
      skipCanonicalReloadRef.current = null;
      return;
    }
    const base = import.meta.env.VITE_API_URL || "";
    const controller = new AbortController();
    let cancelled = false;
    setLoading(true); setLoadError(""); setMissingJob(false); setJob(null); setResolvedSlug("");
    const request = fetch(`${base}/api/public/jobs`, { signal: controller.signal }).then(response => response.ok ? response.json() : Promise.reject(new Error("Unable to load current openings."))).then(async data => {
      if (cancelled) return;
      const items: PublishedJob[] = Array.isArray(data?.items) ? data.items : [];
      const publishedItems = items.filter(item => item.status === "Published");
      setJobs(publishedItems);
      if (!jobId) return;
      const selected = findPublishedJobByParam(publishedItems, jobId);
      if (!selected) { setMissingJob(true); return; }
      const canonicalSlug = uniqueJobSlugFor(selected, publishedItems);
      const canonicalPath = `/careers/${encodeURIComponent(canonicalSlug)}${isApply ? "/apply" : ""}`;
      setResolvedSlug(canonicalSlug);
      if (isApply) {
        const response = await fetch(`${base}/api/public/jobs/${encodeURIComponent(selected.id)}/application-form`, { signal: controller.signal });
        if (!response.ok) {
          if (!cancelled && locationPathnameRef.current !== canonicalPath) {
            skipCanonicalReloadRef.current = { path: canonicalPath, isApply, retry };
            navigate(canonicalPath, { replace: true });
          }
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error || "This job is not accepting website applications.");
        }
        const form = await response.json();
        if (!cancelled) { setJob(form.job); setFormLimit(Number(form.maxFileSizeBytes) || 5 * 1024 * 1024); }
      } else if (!cancelled) {
        setJob(selected);
      }
      if (!cancelled && locationPathnameRef.current !== canonicalPath) {
        skipCanonicalReloadRef.current = { path: canonicalPath, isApply, retry };
        navigate(canonicalPath, { replace: true });
      }
    });
    request.catch(error => { if (!cancelled && !(error instanceof DOMException && error.name === "AbortError")) setLoadError("Live job listings could not be loaded right now. You can retry below or explore sales partner and network opportunities across India."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; controller.abort(); };
  }, [jobId, isApply, retry, navigate]);

  if (missingJob && !loading) return <NotFound />;

  const jobPath = (item: PublishedJob) => `/careers/${encodeURIComponent(uniqueJobSlugFor(item, jobs))}`;

  const jobCard = (item: PublishedJob, detail = false) => {
    const method = item.applicationMethod || (item.applicationUrl ? "EXTERNAL" : "WEBSITE");
    const share = async () => {
      try {
        const result = await shareLink(item.title, `View this job at VorldX Reach: ${item.title}`, `${window.location.origin}${jobPath(item)}`);
        setShareStatus(result === "copied" ? "Job link copied" : "");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setShareStatus("Could not share job link");
      }
    };
    return <div className={`mt-4 w-full ${detail ? "max-w-3xl" : "max-w-2xl"}`} key={item.id}>
      <Card as="article" className="min-w-0 border-[var(--color-glass-line)] bg-[var(--color-surface)] p-4 sm:p-5 md:p-6">
        <div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[color-mix(in_oklab,var(--color-gold)_28%,transparent)] bg-[color-mix(in_oklab,var(--color-gold)_8%,transparent)] text-[var(--color-gold)]"><Briefcase className="h-4 w-4" aria-hidden/></span><div className="min-w-0 flex-1"><p className="break-words font-mono text-[11px] font-semibold uppercase tracking-wide text-muted">{[item.employmentType, item.department, item.location].filter(Boolean).join(" / ")}</p>{!detail && <h2 className="mt-2 break-words font-display text-xl font-bold leading-snug text-ink sm:text-2xl">{item.title}</h2>}</div></div>
        {item.compensation && <p className="mt-3 text-sm font-semibold text-[var(--color-gold)]">{item.compensation}</p>}
        <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-muted">{item.description}</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--color-glass-line)] pt-3 text-xs text-muted sm:text-sm">{(item.publishedAt || item.createdAt) && <span>Posted {new Date(item.publishedAt || item.createdAt!).toLocaleDateString()}</span>}{item.applicationDeadline && <span>Deadline {new Date(item.applicationDeadline).toLocaleDateString()}</span>}</div>
        {item.requirements?.length ? <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">{item.requirements.map((requirement, index) => <li key={`${item.id}-${index}`} className="break-words">{requirement}</li>)}</ul> : null}
        <div className={`mt-4 grid gap-2.5 border-t border-[var(--color-glass-line)] pt-3 ${detail ? "sm:grid-cols-2" : "sm:flex sm:flex-wrap sm:items-center sm:justify-between"}`}>
          {detail && <button type="button" onClick={() => void share()} title={`Share ${item.title}`} aria-label={`Share ${item.title}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-glass-line)] text-muted transition hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"><Share2 className="h-4 w-4" aria-hidden/></button>}
          {detail && shareStatus && <span role="status" aria-live="polite" className="self-center text-xs text-muted">{shareStatus}</span>}
          {!detail && <Link className={secondaryButton} to={jobPath(item)}>View details<ArrowUpRight className="h-4 w-4" aria-hidden/></Link>}
          {item.acceptingApplications !== false && detail && ["WEBSITE", "BOTH"].includes(method) && <Link className={button} to={`${jobPath(item)}/apply`}>Apply on Website<ArrowUpRight className="h-4 w-4" aria-hidden/></Link>}
          {item.acceptingApplications !== false && ["EXTERNAL", "BOTH"].includes(method) && item.applicationUrl && /^https:\/\//i.test(item.applicationUrl) && <a className={`${detail ? secondaryButton : button} ${detail ? "" : "w-full"}`} href={item.applicationUrl} target="_blank" rel="noopener noreferrer">Apply<ArrowUpRight className="h-4 w-4" aria-hidden/></a>}
          {item.acceptingApplications === false && <span className="text-sm text-muted">Applications are closed.</span>}
          {item.acceptingApplications !== false && !detail && method === "WEBSITE" && <Link className="text-sm font-semibold text-[var(--color-blue)] underline" to={jobPath(item)}>Apply details</Link>}
          {detail && method === "EXTERNAL" && !item.applicationUrl && <span className="text-sm text-muted">External application form is unavailable.</span>}
        </div>
      </Card>
    </div>;
  };

  return <div className={jobId ? "py-7 sm:py-9 lg:py-12" : "py-12 sm:py-16 lg:py-20"}><Container>
    <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Careers", to: "/careers" }, ...(job ? [{ label: job.title, to: jobPath(job) }] : [])]}/>
    <div className={jobId ? "mt-2 sm:mt-3" : "mt-4"}><SectionHeading as="h1" eyebrow="Careers" title={job ? job.title : "Careers at VorldX Reach"} lead={job ? [job.employmentType, job.department, job.location].filter(Boolean).join(" / ") : "Join our team and help us build the future of tech sales."}/></div>
    {loadError && <div role="alert" className="mt-8 max-w-2xl rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"><p>{loadError}</p><button type="button" className="mt-3 rounded-lg border border-red-500/40 px-3 py-2 font-semibold" onClick={() => setRetry(value => value + 1)}>Retry</button></div>}
    {loading && <div aria-label="Loading current openings" className="mt-8 grid gap-4 md:grid-cols-2">{[0, 1].map(index => <div key={index} className="h-48 animate-pulse rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-surface)]"/>)}</div>}
    {!jobId && !loading && !loadError && jobs.length === 0 && <p className="mt-8 text-sm text-muted">There are no published openings at this time.</p>}
    {!jobId && !loading && jobs.map(item => jobCard(item))}
    {!jobId && (
      <section className="mt-12 border-t border-[var(--color-glass-line)] pt-10">
        <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Roles We Hire For Across India
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              title: "B2B Sales & SDR Executives",
              body: "Outbound prospecting, product demonstrations, and enterprise deal closing for SaaS and tech clients across metro and tier-2 cities.",
            },
            {
              title: "Regional Team Leaders",
              body: "Lead local sales pods, mentor field reps, and drive territory revenue with structured KPIs and CRM visibility.",
            },
            {
              title: "Growth, Marketing & Tech Operations",
              body: "Support demand generation, funnel analytics, and sales enablement from our Lucknow hub and remote teams.",
            },
          ].map((role) => (
            <Card key={role.title} className="border-[var(--color-glass-line)] bg-[var(--color-surface)] p-5">
              <h3 className="font-display text-[17px] font-semibold text-ink">{role.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{role.body}</p>
            </Card>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to="/team-network" className={button}>
            Explore team &amp; network
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link to="/join-us" className={secondaryButton}>
            Join or partner with us
          </Link>
        </div>
      </section>
    )}
    {!loading && jobId && job && !isApply && <div className="mt-5 sm:mt-7">{jobCard(job, true)}<div className="mt-4 flex flex-wrap items-center gap-4"><Link to="/careers" className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold text-ink transition-colors hover:text-[var(--color-blue)]"><ArrowLeft className="h-4 w-4" aria-hidden/>Back to Careers</Link><Link to="/team-network" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-muted transition-colors hover:text-ink">Team &amp; Network Opportunities</Link><Link to="/join-us" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-muted transition-colors hover:text-ink">Sales Network &amp; Partner Programs</Link></div></div>}
    {!loading && jobId && job && isApply && <div className="mt-5 w-full max-w-3xl"><JobApplicationForm key={job.id} job={job} maxFileSizeBytes={formLimit}/><Link to={jobPath(job)} className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-ink"><ArrowLeft className="h-4 w-4" aria-hidden/>Back to job details</Link></div>}
  </Container></div>;
}
