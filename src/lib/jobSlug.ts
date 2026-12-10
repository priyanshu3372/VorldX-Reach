export type JobSlugInput = {
  id: string;
  title: string;
  department?: string | null;
  location?: string | null;
  publishedAt?: string;
  createdAt?: string;
};

export function jobSlugFor(job: { title: string; department?: string | null; location?: string | null }) {
  return [job.title, job.department, job.location].filter(Boolean).join(" ")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "job-opening";
}

/**
 * Keep unique job URLs unchanged for backward compatibility, while appending an
 * 8-character ID suffix to newer duplicates when multiple published jobs share
 * the same title, department, and location.
 */
export function uniqueJobSlugFor<T extends JobSlugInput>(job: T, allJobs: T[]) {
  const base = jobSlugFor(job);
  const matches = allJobs.filter((item) => jobSlugFor(item) === base);
  if (matches.length <= 1) return base;
  const ordered = [...matches].sort((a, b) => {
    const da = new Date(a.publishedAt || a.createdAt || 0).getTime() || 0;
    const db = new Date(b.publishedAt || b.createdAt || 0).getTime() || 0;
    return da - db || a.id.localeCompare(b.id);
  });
  return ordered[0]?.id === job.id ? base : `${base}--${job.id.slice(0, 8).toLowerCase()}`;
}

/**
 * Resolve a published job from a URL parameter (`id`, current unique slug,
 * historical collision-suffixed `<base>--<8charId>` slug, or base slug).
 */
export function findPublishedJobByParam<T extends JobSlugInput>(publishedJobs: T[], param: string): T | undefined {
  const normalized = param.trim().toLowerCase();
  const exact = publishedJobs.find(
    (item) => item.id.toLowerCase() === normalized || uniqueJobSlugFor(item, publishedJobs) === normalized,
  );
  if (exact) return exact;

  const suffixMatch = normalized.match(/^(.+)--([a-z0-9]{8})$/);
  if (suffixMatch) {
    const [, baseSlug, idPrefix] = suffixMatch;
    const bySuffix = publishedJobs.find(
      (item) => jobSlugFor(item) === baseSlug && item.id.toLowerCase().startsWith(idPrefix),
    );
    if (bySuffix) return bySuffix;
  }

  return publishedJobs.find((item) => jobSlugFor(item) === normalized);
}
