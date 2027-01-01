import { stripHtml } from "../utils/helpers.js";

const EXTERNAL_CACHE_TTL_MS = 5 * 60 * 1000;
let externalJobsCache = { data: [], fetchedAt: 0 };

export async function fetchExternalJobs() {
  const now = Date.now();
  if (externalJobsCache.data.length > 0 && now - externalJobsCache.fetchedAt < EXTERNAL_CACHE_TTL_MS) {
    return externalJobsCache.data;
  }

  const response = await fetch("https://www.arbeitnow.com/api/job-board-api", {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`External job search failed with status ${response.status}`);
  }

  const payload = await response.json();
  const normalized = (payload.data || []).map((job) => ({
    _id: `external-${job.slug}`,
    title: job.title,
    description: stripHtml(job.description) || "View this external listing for full details.",
    location: job.location || (job.remote ? "Remote" : "Location unavailable"),
    jobType:
      Array.isArray(job.job_types) && job.job_types.length > 0
        ? job.job_types.join(", ")
        : job.remote
          ? "Remote"
          : "Not specified",
    requirements: Array.isArray(job.tags) ? job.tags : [],
    position: 1,
    salary: "View listing",
    remote: Boolean(job.remote),
    createdAt: job.created_at
      ? new Date(job.created_at * 1000).toISOString()
      : new Date().toISOString(),
    externalUrl: job.url,
    company: {
      name: job.company_name || "External employer",
      logo: job.company_logo || "",
    },
  }));

  externalJobsCache = { data: normalized, fetchedAt: now };
  return normalized;
}
