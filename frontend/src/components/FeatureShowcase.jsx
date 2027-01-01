import { Link } from "react-router-dom";
import { useHireHubSelector } from "@/state/HireHubContext";

const fallbackCards = [
  {
    company: "CashWise",
    initials: "CW",
    badgeBg: "bg-emerald-500 text-white",
    title: "Marketing Analyst",
    salary: "$95–115K/yr · Full-time job",
    location: "Denver, CO (Hybrid)",
  },
  {
    company: "NextWave",
    initials: "N",
    badgeBg: "bg-indigo-300 text-neutral-950",
    title: "Market Research Assistant",
    salary: "$100K/yr · Full-time job",
    location: "Boston, MA",
  },
  {
    company: "Perceptive",
    initials: "P",
    badgeBg: "bg-emerald-600/80 text-white",
    title: "Brand Manager",
    salary: "$110K/yr · Full-time job",
    location: "Remote",
  },
];

export default function FeatureShowcase() {
  const { allJobs } = useHireHubSelector((store) => store.job);

  const previewCards =
    allJobs.length >= 3
      ? allJobs.slice(0, 3).map((job, idx) => ({
          company: job?.company?.name || fallbackCards[idx].company,
          initials: (job?.company?.name || fallbackCards[idx].company).slice(0, 2).toUpperCase(),
          badgeBg: fallbackCards[idx].badgeBg,
          title: job?.title || fallbackCards[idx].title,
          salary:
            Number.isFinite(Number(job?.salary)) && job?.salary !== ""
              ? `${job.salary} LPA · ${job.jobType || "Full-time"}`
              : `${job?.jobType || "Full-time"}`,
          location: job?.location || "Remote",
        }))
      : fallbackCards;

  return (
    <section className="bg-[#0e1116] px-6 py-20 md:py-28">
      <div className="mx-auto max-w-[1160px]">
        <h2 className="mx-auto max-w-3xl text-center text-3xl font-medium tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
          The largest, most trusted network for careers in tech
        </h2>

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {/* Glowing gradient artwork panel with layered job cards */}
          <div className="hirehub-showcase-gradient relative overflow-hidden rounded-[1.75rem] p-6 shadow-2xl sm:p-10">
            <div className="relative mx-auto flex max-w-md flex-col gap-4">
              {/* Top faded card */}
              <div className="flex items-start gap-3.5 rounded-2xl bg-white/55 p-4 text-neutral-900 backdrop-blur-md">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${previewCards[0].badgeBg}`}>
                  {previewCards[0].initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-neutral-700">{previewCards[0].company}</p>
                  <p className="truncate text-base font-semibold text-neutral-900">{previewCards[0].title}</p>
                  <p className="truncate text-xs text-neutral-700">{previewCards[0].salary}</p>
                  <p className="truncate text-xs text-neutral-600">{previewCards[0].location}</p>
                </div>
              </div>

              {/* Highlighted foreground card */}
              <div className="z-10 -mx-2 flex items-start gap-4 rounded-2xl bg-white p-5 text-neutral-950 shadow-[0_24px_50px_rgba(14,17,22,0.18)] sm:-mx-4">
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-sm font-black ${previewCards[1].badgeBg}`}>
                  {previewCards[1].initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-neutral-500">{previewCards[1].company}</p>
                  <p className="truncate text-lg font-bold text-neutral-950">{previewCards[1].title}</p>
                  <p className="truncate text-sm text-neutral-700">{previewCards[1].salary}</p>
                  <p className="mt-1 truncate text-xs text-neutral-500">{previewCards[1].location}</p>
                </div>
              </div>

              {/* Bottom faded card */}
              <div className="flex items-start gap-3.5 rounded-2xl bg-white/55 p-4 text-neutral-900 backdrop-blur-md">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${previewCards[2].badgeBg}`}>
                  {previewCards[2].initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-neutral-700">{previewCards[2].company}</p>
                  <p className="truncate text-base font-semibold text-neutral-900">{previewCards[2].title}</p>
                  <p className="truncate text-xs text-neutral-700">{previewCards[2].salary}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right copy + CTA */}
          <div className="max-w-md">
            <h3 className="text-3xl font-medium tracking-tight text-white">Get hired</h3>
            <p className="mt-4 text-base leading-relaxed text-[#a0a8b4]">
              Discover personalized job matches, save roles for later, and build a network that helps you land them.
            </p>
            <Link
              to="/signup"
              className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-[#d8ff5c] px-6 text-sm font-semibold text-[#0e1116] transition hover:bg-[#c7f044]"
            >
              Get started
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
