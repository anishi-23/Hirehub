import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import Job from "@/components/Job";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { setSearchedQuery } from "@/state/actions";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { Loader2, Search, X } from "lucide-react";
import { useState } from "react";

const Browse = () => {
  useGetAllJobs();
  const { allJobs, loading, searchedQuery } = useHireHubSelector((store) => store.job);
  const dispatch = useHireHubDispatch();
  const [queryInput, setQueryInput] = useState(searchedQuery);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setSearchedQuery(queryInput.trim()));
  };

  const handleClear = () => {
    setQueryInput("");
    dispatch(setSearchedQuery(""));
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto my-10 max-w-7xl px-5">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {searchedQuery ? `Results for "${searchedQuery}"` : "Browse Jobs"} ({allJobs.length})
            </h1>
            <p className="text-sm text-muted-foreground">
              Live opportunities from HireHub employers and partner job boards.
            </p>
          </div>
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search title, skill, city..."
                className="w-64 pl-9"
              />
            </div>
            <Button type="submit">Search</Button>
            {(searchedQuery || queryInput) && (
              <Button type="button" variant="outline" size="icon" onClick={handleClear} aria-label="Clear search">
                <X className="size-4" />
              </Button>
            )}
          </form>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 size-5 animate-spin" /> Loading jobs...
          </div>
        ) : allJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
            No matching jobs found. Try a broader keyword or clear your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {allJobs.map((job) => (
              <Job key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Browse;
