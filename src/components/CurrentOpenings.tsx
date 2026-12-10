import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Briefcase,
  CalendarDays,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  Share2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui";
import { shareLink } from "@/lib/shareLink";
import { uniqueJobSlugFor } from "@/lib/jobSlug";

type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  compensation?: string;
  description: string;
  requirements?: string[];
  applicationUrl?: string;
  applicationDeadline?: string;
  publishedAt?: string;
  createdAt?: string;
  status?: string;
};

type ViewMode = "cards" | "list";
type SortMode = "newest" | "oldest";

const validApplicationUrl = (value?: string) => {
  try {
    const url = new URL(value || "");
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
};

const postedDate = (job: Job) => job.publishedAt || job.createdAt;
const dateValue = (value?: string) => {
  if (!value) return 0;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
};
const formatDate = (value?: string) => {
  const parsed = value ? new Date(value) : null;
  return parsed && Number.isFinite(parsed.getTime())
    ? parsed.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : undefined;
};
const optionsFrom = (jobs: Job[], pick: (job: Job) => string | undefined) =>
  [...new Set(jobs.map(pick).map((value) => value?.trim()).filter((value): value is string => Boolean(value)))].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" }),
  );

const controlClass =
  "h-11 w-full min-w-0 rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-surface)] px-3 text-sm text-ink outline-none transition-colors focus:border-[var(--color-gold)]";

function JobActions({ job, allJobs, compact = false }: { job: Job; allJobs: Job[]; compact?: boolean }) {
  const [shareStatus, setShareStatus] = useState("");
  const slug = uniqueJobSlugFor(job, allJobs);
  const share = async () => {
    try {
      const result = await shareLink(job.title, `View this job at VorldX Reach: ${job.title}`, `${window.location.origin}/careers/${encodeURIComponent(slug)}`);
      setShareStatus(result === "copied" ? "Link copied" : "");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShareStatus("Could not share link");
    }
  };
  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? "sm:justify-end" : ""}`}>
      <button
        type="button"
        onClick={() => void share()}
        title={`Share ${job.title}`}
        aria-label={`Share ${job.title}`}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-glass-line)] bg-[var(--color-surface)] text-muted transition hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]"
      >
        <Share2 className="h-4 w-4" aria-hidden />
      </button>
      <span className="sr-only" role="status" aria-live="polite">{shareStatus}</span>
      <Link
        to={`/careers/${encodeURIComponent(slug)}`}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--color-glass-line)] px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-[var(--color-blue)] hover:text-[var(--color-blue)]"
      >
        View Details <ArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
      {validApplicationUrl(job.applicationUrl) ? (
        <a
          href={job.applicationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[var(--color-gold)] px-4 py-2 text-sm font-semibold text-[#141207] transition-all hover:brightness-105"
        >
          Apply Now <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      ) : (
        <span className="px-2 py-2 text-sm text-muted" aria-label="Applications unavailable">
          Applications unavailable
        </span>
      )}
    </div>
  );
}

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages: Array<number | "left-ellipsis" | "right-ellipsis"> = [];
  if (totalPages <= 7) {
    pages.push(...Array.from({ length: totalPages }, (_, index) => index + 1));
  } else {
    const visible = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
      .filter((page) => page >= 1 && page <= totalPages)
      .sort((a, b) => a - b);
    visible.forEach((page, index) => {
      if (index > 0 && page - visible[index - 1] > 1) {
        pages.push(index === 1 ? "left-ellipsis" : "right-ellipsis");
      }
      pages.push(page);
    });
  }

  const pageButton =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="Job listing pages" className="mt-6 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        className={`${pageButton} gap-1 border-[var(--color-glass-line)] text-ink hover:border-[var(--color-blue)]`}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Previous</span>
      </button>
      {pages.map((page, index) =>
        typeof page === "number" ? (
          <button
            key={page}
            type="button"
            className={`${pageButton} ${
              page === currentPage
                ? "border-[var(--color-blue)] bg-[color-mix(in_oklab,var(--color-blue)_14%,transparent)] text-[var(--color-blue)]"
                : "border-[var(--color-glass-line)] text-ink hover:border-[var(--color-blue)]"
            }`}
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? "page" : undefined}
            aria-label={`Page ${page}`}
          >
            {page}
          </button>
        ) : (
          <span key={`${page}-${index}`} className="px-1 text-muted" aria-hidden="true">
            …
          </span>
        ),
      )}
      <button
        type="button"
        className={`${pageButton} gap-1 border-[var(--color-glass-line)] text-ink hover:border-[var(--color-blue)]`}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
      >
        <span className="hidden sm:inline">Next</span> <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </nav>
  );
}

export default function CurrentOpenings() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<ViewMode>("cards");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [compensation, setCompensation] = useState("");
  const [sort, setSort] = useState<SortMode>("newest");
  const [page, setPage] = useState(1);

  const load = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ""}/api/public/jobs`, {
        signal,
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Current openings are temporarily unavailable.");
      const data = await response.json();
      const unique = new Map<string, Job>();
      for (const job of Array.isArray(data?.items) ? data.items : []) {
        if (job?.id && job.status === "Published") unique.set(job.id, job);
      }
      setJobs([...unique.values()]);
    } catch (e) {
      if (!signal.aborted) {
        setJobs([]);
        setError("Live job openings could not be loaded right now. You can retry below or visit our Careers page.");
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [attempt, load]);

  const departments = useMemo(() => optionsFrom(jobs, (job) => job.department), [jobs]);
  const locations = useMemo(() => optionsFrom(jobs, (job) => job.location), [jobs]);
  const employmentTypes = useMemo(() => optionsFrom(jobs, (job) => job.employmentType), [jobs]);
  const compensationOptions = useMemo(() => optionsFrom(jobs, (job) => job.compensation), [jobs]);

  const matchingJobs = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return jobs
      .filter((job) => {
        const searchable = [
          job.title,
          job.department,
          job.location,
          job.employmentType,
          job.compensation,
          job.description,
          ...(job.requirements || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase();
        return (
          (!query || searchable.includes(query)) &&
          (!department || job.department === department) &&
          (!location || job.location === location) &&
          (!employmentType || job.employmentType === employmentType) &&
          (!compensation || job.compensation === compensation)
        );
      })
      .sort((a, b) => {
        const dateDifference = dateValue(postedDate(a)) - dateValue(postedDate(b));
        return (sort === "newest" ? -dateDifference : dateDifference) || a.title.localeCompare(b.title);
      });
  }, [jobs, search, department, location, employmentType, compensation, sort]);

  const pageSize = view === "cards" ? 6 : 10;
  const totalPages = Math.ceil(matchingJobs.length / pageSize);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const visibleJobs = matchingJobs.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasFilters = Boolean(search || department || location || employmentType || compensation);
  const resetFilters = () => {
    setSearch("");
    setDepartment("");
    setLocation("");
    setEmploymentType("");
    setCompensation("");
    setSort("newest");
    setPage(1);
  };
  const updateView = (nextView: ViewMode) => {
    setView(nextView);
    setPage(1);
  };

  return (
    <section aria-labelledby="current-openings-title" className="mt-10 sm:mt-14">
      <div className="flex flex-col gap-4 border-b border-[var(--color-glass-line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
            Careers
          </p>
          <h2 id="current-openings-title" className="mt-2 font-display text-2xl font-bold text-[var(--color-blue)] sm:text-3xl">
            Current Openings
          </h2>
          <p className="mt-1 text-sm text-muted" aria-live="polite">
            {loading ? "Loading open roles…" : `${matchingJobs.length} ${matchingJobs.length === 1 ? "job" : "jobs"} matching your search`}
          </p>
        </div>

        <Link
          to="/careers"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-ink underline decoration-[var(--color-gold)] underline-offset-4 transition-colors hover:text-[var(--color-blue)] sm:self-auto"
        >
          View all openings <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-surface)]/70 p-3 sm:p-4">
        <label className="relative block">
          <span className="sr-only">Search jobs</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search title, skills, department, or keyword"
            className={`${controlClass} pl-10 pr-4`}
          />
        </label>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="grid min-w-0 gap-1.5 text-xs font-medium text-muted">
            Department
            <select className={controlClass} value={department} onChange={(event) => { setDepartment(event.target.value); setPage(1); }}>
              <option value="">All departments</option>
              {departments.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-1.5 text-xs font-medium text-muted">
            Location
            <select className={controlClass} value={location} onChange={(event) => { setLocation(event.target.value); setPage(1); }}>
              <option value="">All locations</option>
              {locations.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-1.5 text-xs font-medium text-muted">
            Job type
            <select className={controlClass} value={employmentType} onChange={(event) => { setEmploymentType(event.target.value); setPage(1); }}>
              <option value="">All job types</option>
              {employmentTypes.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-1.5 text-xs font-medium text-muted">
            Salary / compensation
            <select className={controlClass} value={compensation} onChange={(event) => { setCompensation(event.target.value); setPage(1); }}>
              <option value="">All compensation</option>
              {compensationOptions.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-col gap-3 border-t border-[var(--color-glass-line)] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 text-xs font-medium text-muted">
            Sort by
            <select
              className="h-10 min-w-0 rounded-xl border border-[var(--color-glass-line)] bg-[var(--color-surface)] px-3 text-sm text-ink outline-none focus:border-[var(--color-gold)]"
              value={sort}
              onChange={(event) => { setSort(event.target.value as SortMode); setPage(1); }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            {hasFilters || sort !== "newest" ? (
              <button type="button" onClick={resetFilters} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:text-ink">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
              </button>
            ) : null}
            <div className="inline-flex rounded-full border border-[var(--color-glass-line)] bg-[var(--color-paper)] p-1" role="group" aria-label="Job view">
              <button
                type="button"
                onClick={() => updateView("cards")}
                aria-pressed={view === "cards"}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors ${view === "cards" ? "bg-[color-mix(in_oklab,var(--color-blue)_16%,transparent)] text-[var(--color-blue)]" : "text-muted hover:text-ink"}`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden /> Cards
              </button>
              <button
                type="button"
                onClick={() => updateView("list")}
                aria-pressed={view === "list"}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors ${view === "list" ? "bg-[color-mix(in_oklab,var(--color-blue)_16%,transparent)] text-[var(--color-blue)]" : "text-muted hover:text-ink"}`}
              >
                <List className="h-4 w-4" aria-hidden /> List
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className={`mt-5 grid gap-3 ${view === "cards" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`} aria-label="Loading jobs">
          {Array.from({ length: view === "cards" ? 3 : 4 }, (_, index) => (
            <div key={index} aria-hidden="true" className="h-52 animate-pulse rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-surface)]" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
          <p>{error}</p>
          <button type="button" className="mt-3 min-h-10 rounded-full border border-red-500/40 px-4 py-2 font-semibold text-ink transition-colors hover:bg-red-500/10" onClick={() => setAttempt((value) => value + 1)}>
            Try again
          </button>
        </div>
      ) : matchingJobs.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-surface)] px-5 py-10 text-center sm:py-12">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-[var(--color-glass-line)] bg-[var(--color-paper)] text-[var(--color-blue)]">
            <Briefcase className="h-5 w-5" aria-hidden />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-ink">
            {jobs.length ? "No jobs match these filters" : "No current openings"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            {jobs.length
              ? "Try a different keyword or clear your filters to see more opportunities."
              : "There are no published openings right now. Please check back soon."}
          </p>
          {jobs.length && (hasFilters || sort !== "newest") ? (
            <button type="button" onClick={resetFilters} className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--color-gold)] px-5 py-2 text-sm font-semibold text-[#141207] transition-all hover:brightness-105">
              Clear filters
            </button>
          ) : null}
        </div>
      ) : view === "cards" ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleJobs.map((job) => {
            const published = formatDate(postedDate(job));
            const deadline = formatDate(job.applicationDeadline);
            return (
              <Card as="article" key={job.id} className="flex min-w-0 flex-col border-[var(--color-glass-line)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[color-mix(in_oklab,var(--color-blue)_45%,var(--color-glass-line))] sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[color-mix(in_oklab,var(--color-blue)_30%,transparent)] bg-[color-mix(in_oklab,var(--color-blue)_10%,transparent)] text-[var(--color-blue)]">
                    <Briefcase className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-display text-lg font-bold leading-snug text-[var(--color-blue)]">{job.title}</h3>
                    <p className="mt-1 break-words text-sm text-muted">{[job.department, job.location, job.employmentType].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>

                <p className="mt-4 line-clamp-4 whitespace-pre-line break-words text-sm leading-relaxed text-muted">{job.description}</p>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--color-glass-line)] pt-3 text-xs text-muted">
                  {job.compensation ? <span className="inline-flex items-center gap-1.5 font-semibold text-ink"><Banknote className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden />{job.compensation}</span> : null}
                  {published ? <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" aria-hidden />Posted {published}</span> : null}
                  {deadline ? <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden />Apply by {deadline}</span> : null}
                </div>

                <div className="mt-auto pt-4">
                  <JobActions job={job} allJobs={jobs} />
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {visibleJobs.map((job) => {
            const published = formatDate(postedDate(job));
            const deadline = formatDate(job.applicationDeadline);
            return (
              <Card as="article" key={job.id} className="grid min-w-0 gap-4 border-[var(--color-glass-line)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[color-mix(in_oklab,var(--color-blue)_45%,var(--color-glass-line))] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
                <div className="min-w-0">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[color-mix(in_oklab,var(--color-blue)_30%,transparent)] bg-[color-mix(in_oklab,var(--color-blue)_10%,transparent)] text-[var(--color-blue)]">
                      <Briefcase className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-display text-lg font-bold leading-snug text-[var(--color-blue)]">{job.title}</h3>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
                        {job.department ? <span>{job.department}</span> : null}
                        {job.location ? <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{job.location}</span> : null}
                        {job.employmentType ? <span>{job.employmentType}</span> : null}
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 whitespace-pre-line break-words text-sm leading-relaxed text-muted">{job.description}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    {job.compensation ? <span className="inline-flex items-center gap-1.5 font-semibold text-ink"><Banknote className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden />{job.compensation}</span> : null}
                    {published ? <span>Posted {published}</span> : null}
                    {deadline ? <span>Deadline {deadline}</span> : null}
                  </div>
                </div>
                <JobActions job={job} allJobs={jobs} compact />
              </Card>
            );
          })}
        </div>
      )}

      {!loading && !error && matchingJobs.length > 0 ? (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
      ) : null}
    </section>
  );
}
