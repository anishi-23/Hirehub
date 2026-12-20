import { ArrowUpRight, MapPin } from "lucide-react";
import { Badge } from "./ui/badge";
import { useRouter } from "@/lib/navigation";

const LatestJobCards = ({ job }) => {
  const router = useRouter()

  return (
    <article
      onClick={() => router.push(`/description/${job._id}`)}
      className="group cursor-pointer rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl hover:shadow-primary/5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 font-semibold text-primary">
          {job?.company?.name?.slice(0, 1)?.toUpperCase() || "H"}
        </div>
        <ArrowUpRight className="size-5 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
      <div className="mt-6">
        <h2 className="font-semibold tracking-tight">
          {job?.company?.name}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5" />
          {job?.location || "Location not specified"}
        </p>
      </div>

      <div>
        <h3 className="my-3 text-lg font-semibold">
          {job?.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {job?.description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <Badge variant="secondary">
          {job?.position} Positions
        </Badge>

        <Badge variant="outline">
          {job?.jobType}
        </Badge>

        <Badge className="bg-primary text-primary-foreground">
          {job?.salary} LPA
        </Badge>
      </div>
    </article>
  )
}

export default LatestJobCards
