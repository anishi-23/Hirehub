import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import FilterCard from "@/components/FilterCard";
import Job from "@/components/Job";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { useHireHubSelector } from "@/state/HireHubContext";
import { useRouter } from "@/lib/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

function matchesSalaryRange(salary, range) {
  const numericSalary = Number(salary);
  if (!Number.isFinite(numericSalary)) return false;
  if (range === "0-5 LPA") return numericSalary >= 0 && numericSalary <= 5;
  if (range === "5-15 LPA") return numericSalary > 5 && numericSalary <= 15;
  if (range === "15+ LPA") return numericSalary > 15;
  return true;
}

const Jobs = () => {
  const router = useRouter();
  useGetAllJobs();

  const { allJobs, loading, searchedQuery } = useHireHubSelector((store) => store.job);
  const { user } = useHireHubSelector((store) => store.auth);
  const [selectedFilter, setSelectedFilter] = useState("");

  useEffect(() => {
    if (user?.role === "recruiter") {
      router.push("/admin/companies");
    }
  }, [user?.role, router]);

  const filterJobs = useMemo(() => {
    const activeFilter = selectedFilter.trim();
    const baseQuery = searchedQuery.trim().toLowerCase();

    return allJobs.filter((job) => {
      if (baseQuery) {
        const matchesBase = [
          job?.title,
          job?.description,
          job?.location,
          job?.jobType,
          job?.company?.name,
          ...(job?.requirements || []),
        ].filter(Boolean).join(" ").toLowerCase().includes(baseQuery);
        if (!matchesBase) return false;
      }

      if (!activeFilter) return true;

      if (["0-5 LPA", "5-15 LPA", "15+ LPA"].includes(activeFilter)) {
        return matchesSalaryRange(job?.salary, activeFilter);
      }

      if (activeFilter === "Remote") {
        return Boolean(job?.remote) || /remote/i.test(job?.location || "") || /remote/i.test(job?.jobType || "");
      }

      const needle = activeFilter.toLowerCase();
      return [
        job?.title,
        job?.description,
        job?.location,
        job?.jobType,
        ...(job?.requirements || []),
      ].filter(Boolean).join(" ").toLowerCase().includes(needle);
    });
  }, [allJobs, selectedFilter, searchedQuery]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto mt-6 max-w-7xl px-5 pb-10">
        <div className="flex flex-col gap-6 md:flex-row">
          {/* Sidebar Filter */}
          <div className="w-full shrink-0 md:w-64">
            <FilterCard
              selectedValue={selectedFilter}
              onChange={setSelectedFilter}
              onClear={() => setSelectedFilter("")}
            />
          </div>

          {/* Job List */}
          <div className="min-w-0 flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-20 text-muted-foreground">
                <Loader2 className="mr-2 size-5 animate-spin" /> Loading jobs...
              </div>
            ) : filterJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
                No jobs match the selected filter. Try clearing filters to see all available roles.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {filterJobs.map((job) => (
                  <motion.div
                    key={job?._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Job job={job} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Jobs;
