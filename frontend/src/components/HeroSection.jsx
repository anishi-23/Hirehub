import { useState } from "react";
import { ArrowUp, Search } from "lucide-react";
import { useHireHubDispatch } from "@/state/HireHubContext";
import { setSearchedQuery } from "@/state/actions";
import { useRouter } from "@/lib/navigation";

const quickChips = ["Frontend", "Full-time", "Remote", "Internship"];

export default function HeroSection() {
  const [query, setQuery] = useState("");
  const dispatch = useHireHubDispatch();
  const router = useRouter();

  const runSearch = (value) => {
    dispatch(setSearchedQuery(value.trim()));
    router.push("/browse");
  };

  const searchJobHandler = (event) => {
    event.preventDefault();
    runSearch(query);
  };

  return (
    <section className="hirehub-hero-mesh relative flex min-h-[92vh] w-full flex-col items-center justify-center overflow-hidden px-5 pt-28 pb-24">
      <div aria-hidden="true" className="hirehub-hero-fade pointer-events-none absolute inset-x-0 bottom-0 h-44" />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <h1 className="hirehub-display text-6xl font-extrabold uppercase leading-[0.9] text-white sm:text-7xl md:text-8xl lg:text-[7.2rem]">
          Let&apos;s find
          <br />
          your next job
        </h1>

        <p className="mt-6 max-w-xl text-base font-medium text-white/85 sm:text-lg">
          Companies ready to hire. Live roles across every level and location.
        </p>

        {/* Big white pill search bar */}
        <form
          onSubmit={searchJobHandler}
          className="mt-10 flex w-full max-w-[780px] items-center gap-3 rounded-2xl bg-white p-2.5 pl-5 shadow-[0_24px_60px_rgba(0,0,0,0.38)]"
        >
          <Search className="size-6 shrink-0 text-neutral-700" strokeWidth={2} />
          <input
            type="search"
            aria-label="Search jobs"
            placeholder="Entry-level frontend roles using React"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent py-3 text-base text-neutral-900 outline-none placeholder:text-neutral-500 sm:text-lg"
          />
          <button
            type="submit"
            aria-label="Search jobs"
            className="grid size-12 shrink-0 place-items-center rounded-xl bg-neutral-200/90 text-neutral-600 transition hover:bg-[#d8ff5c] hover:text-[#0e1116]"
          >
            <ArrowUp className="size-5" strokeWidth={2.2} />
          </button>
        </form>

        {/* Subtle translucent quick filter chips */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {quickChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => runSearch(chip)}
              className="rounded-lg border border-white/25 bg-white/5 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-sm transition hover:border-[#d8ff5c]/70 hover:bg-[#d8ff5c]/15 hover:text-white sm:text-sm"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
