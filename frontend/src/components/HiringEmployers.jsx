import { useHireHubSelector } from "@/state/HireHubContext";

const defaultEmployers = [
  { name: "Stripe", style: "font-bold tracking-tight text-2xl lowercase" },
  { name: "Northstar Labs", style: "font-semibold tracking-tight text-lg" },
  { name: "Vercel", style: "font-bold tracking-wide text-xl" },
  { name: "Linear", style: "font-semibold tracking-tight text-xl" },
  { name: "Notion", style: "font-serif font-bold text-2xl" },
  { name: "Figma", style: "font-bold tracking-tight text-xl" },
  { name: "Airbnb", style: "font-bold tracking-tight text-xl lowercase" },
  { name: "Datadog", style: "font-bold tracking-wide text-lg uppercase" },
];

export default function HiringEmployers() {
  const { allJobs } = useHireHubSelector((store) => store.job);

  const liveCompanies = Array.from(
    new Set(
      (allJobs || [])
        .map((job) => job?.company?.name?.trim())
        .filter((name) => name && name.length <= 24),
    ),
  )
    .slice(0, 6)
    .map((name) => ({ name, style: "font-semibold tracking-tight text-lg" }));

  const employers = liveCompanies.length >= 4 ? liveCompanies : defaultEmployers;
  const marqueeItems = [...employers, ...employers];

  return (
    <section className="overflow-hidden bg-[#0e1116] py-16 md:py-24">
      <div className="mx-auto mb-7 flex max-w-[1380px] items-center gap-2.5 px-6">
        <span className="size-2 rounded-full bg-[#d8ff5c]" aria-hidden="true" />
        <p className="text-sm font-medium text-white/90">Employers hiring on HireHub</p>
      </div>

      <div className="relative">
        <div className="hirehub-marquee-track gap-4 px-4">
          {marqueeItems.map((employer, index) => (
            <div
              key={`${employer.name}-${index}`}
              className="grid h-44 w-52 shrink-0 place-items-center rounded-2xl border border-white/[0.04] bg-[#1a1d24] px-5 text-center text-[#9ba3b0] transition hover:border-white/15 hover:text-white sm:h-52 sm:w-60"
            >
              <span className={employer.style}>{employer.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
