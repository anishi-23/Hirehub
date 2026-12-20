import { useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, Search, Sparkles } from "lucide-react";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { setSearchedQuery } from "@/state/actions";
import { useRouter } from "@/lib/navigation";
import { Button } from "./ui/button";

export default function HeroSection() {
  const [query, setQuery] = useState("");
  const dispatch = useHireHubDispatch();
  const router = useRouter();
  const { allJobs } = useHireHubSelector((store) => store.job);
  const featuredJob = allJobs[0];

  const searchJobHandler = (event) => {
    event.preventDefault();
    dispatch(setSearchedQuery(query.trim()));
    router.push("/browse");
  };

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 -top-32 -z-10 size-[34rem] rounded-full bg-primary/10 blur-3xl" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-16 md:py-24 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-4 py-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            Make room for what comes next
          </div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            Work that fits{" "}
            <span className="font-serif font-medium italic text-primary">your next chapter.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Find thoughtful opportunities, meet teams doing meaningful work, and take your next step with confidence.
          </p>

          <form
            onSubmit={searchJobHandler}
            className="mt-9 flex max-w-2xl items-center gap-3 rounded-2xl border border-border bg-card p-2 shadow-lg shadow-primary/5"
          >
            <Search className="ml-3 size-5 shrink-0 text-muted-foreground" />
            <input
              type="search"
              aria-label="Search jobs"
              placeholder="Role, skill, or keyword"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" className="h-12 rounded-xl px-5">
              Explore roles <ArrowUpRight className="ml-2 size-4" />
            </Button>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">
            Start with a title, a skill, or the kind of work you want to do.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div aria-hidden="true" className="absolute -left-7 top-10 size-24 rounded-[2rem] bg-accent/70 rotate-12" />
          <div aria-hidden="true" className="absolute -bottom-6 -right-6 size-32 rounded-full border-[18px] border-primary/10" />
          <div className="relative rounded-[2rem] border border-border bg-card p-7 shadow-2xl shadow-primary/10 sm:p-9">
            <div className="flex items-start justify-between">
              <div className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <BriefcaseBusiness className="size-6" />
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                A fresh start
              </span>
            </div>
            {featuredJob ? (
              <>
                <p className="mt-10 text-sm text-muted-foreground">A role to explore</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">{featuredJob.title}</h2>
                <p className="mt-2 text-muted-foreground">{featuredJob.company?.name}</p>
                <div className="mt-7 flex flex-wrap gap-2">
                  {[featuredJob.location, featuredJob.jobType].filter(Boolean).map((detail) => (
                    <span key={detail} className="rounded-full border border-border px-3 py-1.5 text-sm">
                      {detail}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="mt-10 text-sm text-muted-foreground">Your search starts here</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">A better fit is out there.</h2>
                <p className="mt-3 leading-7 text-muted-foreground">
                  Explore roles by the work you enjoy, the skills you bring, and where you want to grow.
                </p>
              </>
            )}
            <div className="mt-9 flex items-center gap-3 border-t border-border pt-5">
              <div className="flex -space-x-2" aria-hidden="true">
                <span className="size-8 rounded-full border-2 border-card bg-primary/20" />
                <span className="size-8 rounded-full border-2 border-card bg-accent" />
                <span className="size-8 rounded-full border-2 border-card bg-secondary" />
              </div>
              <p className="text-sm text-muted-foreground">A little clarity can change everything.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
