import { useRouter } from "@/lib/navigation";

function formatCompensation(salary) {
  if (salary === undefined || salary === null || salary === "") return "Competitive pay";
  const numeric = Number(salary);
  if (Number.isFinite(numeric)) return `Up to ${numeric} LPA`;
  return String(salary);
}

const LatestJobCards = ({ job }) => {
  const router = useRouter();

  const handleClick = () => {
    if (job?.externalUrl) {
      window.open(job.externalUrl, "_blank", "noopener,noreferrer");
    } else if (job?._id) {
      router.push(`/description/${job._id}`);
    }
  };

  const metaParts = [
    job?.company?.name,
    job?.location,
    job?.jobType,
  ].filter(Boolean);

  return (
    <article
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      role="button"
      tabIndex={0}
      className="group flex min-h-[192px] cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-[#14171d] p-7 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#d8ff5c]/45 hover:bg-[#181c23]"
    >
      <div>
        <h3 className="line-clamp-2 text-xl font-medium tracking-tight text-white transition group-hover:text-[#d8ff5c]">
          {job?.title}
        </h3>
        <p className="mt-1.5 text-sm text-[#8f98a6]">
          {formatCompensation(job?.salary)}
        </p>
      </div>

      <p className="mt-8 line-clamp-2 text-xs font-medium text-[#d8dde6]/85">
        {metaParts.join(" · ") || "Remote · Full-time"}
      </p>
    </article>
  );
};

export default LatestJobCards;
