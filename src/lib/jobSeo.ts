export type JobSeoInput = {
  title: string;
  department?: string | null;
  location?: string | null;
  employmentType?: string | null;
  description?: string | null;
  publishedAt?: string;
  createdAt?: string;
  applicationDeadline?: string;
  acceptingApplications?: boolean;
  status?: string;
};

const EMPLOYMENT_TYPE_MAP: Record<string, string> = {
  "full-time": "FULL_TIME",
  "full time": "FULL_TIME",
  full_time: "FULL_TIME",
  "part-time": "PART_TIME",
  "part time": "PART_TIME",
  part_time: "PART_TIME",
  contract: "CONTRACTOR",
  contractor: "CONTRACTOR",
  temporary: "TEMPORARY",
  temp: "TEMPORARY",
  intern: "INTERN",
  internship: "INTERN",
  volunteer: "VOLUNTEER",
  "per diem": "PER_DIEM",
  "per-diem": "PER_DIEM",
  per_diem: "PER_DIEM",
  other: "OTHER",
};

export function mapEmploymentType(raw?: string | null): string | string[] | undefined {
  if (!raw?.trim()) return undefined;
  const mapped = [...new Set(
    raw
      .split(/[,/]+/)
      .map((part) => EMPLOYMENT_TYPE_MAP[part.trim().toLowerCase()])
      .filter((value): value is string => Boolean(value)),
  )];
  if (!mapped.length) return undefined;
  return mapped.length === 1 ? mapped[0] : mapped;
}

export function isJobDeadlineExpired(applicationDeadline?: string, now = new Date()): boolean {
  if (!applicationDeadline?.trim()) return false;
  const trimmed = applicationDeadline.trim();
  const dateOnly = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  const cutoff = dateOnly ? new Date(`${dateOnly[1]}T23:59:59.999Z`) : new Date(trimmed);
  if (Number.isNaN(cutoff.getTime())) return true;
  return cutoff.getTime() < now.getTime();
}

function parseExplicitPhysicalLocation(raw?: string | null): { addressLocality: string; addressCountry: string } | null {
  const location = raw?.trim();
  if (!location || /\bremote\b/i.test(location)) return null;
  const match = location.match(/^(.+?),\s*(india|in)$/i);
  if (!match) return null;
  const locality = match[1].trim();
  if (!locality) return null;
  return { addressLocality: locality, addressCountry: "IN" };
}

export function buildJobMetaDescription(job: JobSeoInput): string {
  const header = [job.title, job.employmentType, job.location]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" · ");
  const cleanDesc = (job.description || "").replace(/\s+/g, " ").trim();
  const combined = cleanDesc ? `${header} — ${cleanDesc}` : `${header} at VorldX Reach.`;
  if (combined.length <= 155) return combined;
  const sliced = combined.slice(0, 154);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

export function buildJobPostingSchema(
  job: JobSeoInput,
  canonicalUrl: string,
  organizationName: string,
  siteUrl: string,
  now = new Date(),
): Record<string, unknown> | null {
  if (job.status && job.status !== "Published") return null;
  if (job.acceptingApplications === false) return null;
  if (isJobDeadlineExpired(job.applicationDeadline, now)) return null;

  const title = job.title?.trim();
  const description = job.description?.trim();
  const datePosted = job.publishedAt || job.createdAt;
  if (!title || !description || !datePosted || Number.isNaN(new Date(datePosted).getTime())) {
    return null;
  }

  // Remote jobs require applicantLocationRequirements; physical jobs require addressCountry.
  // Because the Job model stores only a free-text location string, suppress JobPosting unless
  // an explicit physical locality + country is available rather than fabricating geography.
  const physicalLocation = parseExplicitPhysicalLocation(job.location);
  if (!physicalLocation) return null;

  const employmentType = mapEmploymentType(job.employmentType);

  return {
    "@type": "JobPosting",
    title,
    description,
    url: canonicalUrl,
    hiringOrganization: {
      "@type": "Organization",
      name: organizationName,
      sameAs: `${siteUrl.replace(/\/+$/, "")}/`,
    },
    datePosted,
    ...(job.applicationDeadline ? { validThrough: job.applicationDeadline } : {}),
    ...(employmentType ? { employmentType } : {}),
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: physicalLocation.addressLocality,
        addressCountry: physicalLocation.addressCountry,
      },
    },
  };
}
