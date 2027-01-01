import { Button } from "./ui/button";
import { Bookmark, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { useRouter } from "@/lib/navigation";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { toggleSavedJob } from "@/state/actions";
import { toast } from "sonner";

function formatSalary(salary) {
  if (salary === undefined || salary === null || salary === "") return "Not disclosed";
  const numeric = Number(salary);
  if (Number.isFinite(numeric)) return `Up to ${numeric} LPA`;
  return String(salary);
}

function formatDaysAgo(timestamp) {
  if (!timestamp) return "Recently";
  const createdAt = new Date(timestamp);
  if (Number.isNaN(createdAt.getTime())) return "Recently";
  const diffDays = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "1 day ago";
  return `${diffDays} days ago`;
}

const Job = ({ job }) => {
  const router = useRouter();
  const dispatch = useHireHubDispatch();
  const { savedJobIds } = useHireHubSelector((store) => store.job);
  const isSaved = savedJobIds.includes(job?._id);

  const handleSaveToggle = () => {
    if (!job?._id) return;
    dispatch(toggleSavedJob(job._id));
    toast.success(isSaved ? "Removed from saved jobs" : "Saved for later");
  };

  const handleOpenJob = () => {
    if (job?.externalUrl) {
      window.open(job.externalUrl, "_blank", "noopener,noreferrer");
    } else if (job?._id) {
      router.push(`/description/${job._id}`);
    }
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#14171d] p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#d8ff5c]/45 hover:bg-[#181c23]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[#8f98a6]">
          {formatDaysAgo(job?.createdAt)}
        </p>

        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full border-white/15 bg-transparent hover:border-[#d8ff5c]/60 hover:bg-[#d8ff5c]/10"
          onClick={handleSaveToggle}
          aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
          aria-pressed={isSaved}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-[#d8ff5c] text-[#d8ff5c]" : "text-white/80"}`} />
        </Button>
      </div>

      <div className="my-4 flex items-center gap-3">
        <Avatar className="h-11 w-11 shrink-0 rounded-xl border border-white/10">
          <AvatarImage src={job?.company?.logo || undefined} alt={job?.company?.name || "Company"} />
          <AvatarFallback className="rounded-xl bg-[#d8ff5c]/15 text-sm font-bold text-[#d8ff5c]">
            {job?.company?.name?.slice(0, 1)?.toUpperCase() || "H"}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-white">
            {job?.company?.name || "Company"}
          </h2>
          <p className="truncate text-xs text-[#8f98a6]">
            {job?.location || "Location unavailable"}
          </p>
        </div>
      </div>

      <div className="flex-1">
        <h3 className="my-1.5 line-clamp-2 text-lg font-semibold leading-snug text-white">
          {job?.title}
        </h3>
        <p className="line-clamp-2 text-sm text-[#96a0ae]">
          {job?.description}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="bg-white/10 text-white/90 hover:bg-white/15">
          {job?.position || 1} {(job?.position || 1) === 1 ? "Position" : "Positions"}
        </Badge>

        {job?.jobType && (
          <Badge variant="outline" className="border-white/15 text-[#c8cfd9]">
            {job.jobType}
          </Badge>
        )}

        <Badge className="bg-[#d8ff5c] font-semibold text-[#0e1116] hover:bg-[#c7f044]">
          {formatSalary(job?.salary)}
        </Badge>
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <Button
          variant="outline"
          onClick={handleOpenJob}
          className="flex-1 rounded-xl border-white/15 bg-transparent text-white hover:border-[#d8ff5c]/60 hover:bg-white/5 hover:text-white"
        >
          {job?.externalUrl ? (
            <>
              View Job <ExternalLink className="ml-1.5 size-3.5" />
            </>
          ) : (
            "Details"
          )}
        </Button>

        <Button
          variant={isSaved ? "secondary" : "default"}
          onClick={handleSaveToggle}
          className={
            isSaved
              ? "flex-1 rounded-xl bg-white/10 text-white hover:bg-white/15"
              : "flex-1 rounded-xl bg-[#d8ff5c] font-semibold text-[#0e1116] hover:bg-[#c7f044]"
          }
        >
          {isSaved ? "Saved" : "Save"}
        </Button>
      </div>
    </div>
  );
};

export default Job;
