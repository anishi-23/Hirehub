import LatestJobCards from "./LatestJobCards";
import { useHireHubSelector } from "@/state/HireHubContext";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

const LatestJobs = () => {
  const { allJobs, loading } = useHireHubSelector((store) => store.job);

  return (
    <section className="bg-[#0e1116] px-5 py-20 md:py-24">
      <div className="mx-auto max-w-[1160px]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Explore live roles hiring right now
          </h2>
          <p className="mt-4 text-sm text-[#a0a8b4] sm:text-base">
            No matter your background, discover opportunities across HireHub and global job boards.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <div className="col-span-full flex items-center justify-center rounded-2xl border border-white/10 bg-[#14171d] py-16 text-[#96a0ae]">
              <Loader2 className="mr-2 size-5 animate-spin text-[#d8ff5c]" /> Loading live roles...
            </div>
          ) : allJobs.length <= 0 ? (
            <p className="col-span-full rounded-2xl border border-dashed border-white/15 bg-[#14171d] p-12 text-center text-[#96a0ae]">
              No roles are listed yet. Check back soon.
            </p>
          ) : (
            allJobs.slice(0, 6).map((job) => (
              <LatestJobCards key={job._id} job={job} />
            ))
          )}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
          <Link
            to="/jobs"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-[#d8ff5c] px-8 text-sm font-semibold text-[#0e1116] transition hover:bg-[#c7f044]"
          >
            Explore all opportunities
          </Link>
          <Link
            to="/signup"
            className="text-xs font-medium text-white/80 underline-offset-4 transition hover:text-[#d8ff5c] hover:underline"
          >
            Hiring for your team? Post a job
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LatestJobs;
