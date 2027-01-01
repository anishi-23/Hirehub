import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { useHireHubSelector } from "@/state/HireHubContext";

const AppliedJobTable = () => {
  const { allAppliedJobs } = useHireHubSelector((store) => store.job);

  return (
    <div>
      <Table>
        <TableCaption>A list of your applied jobs</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Job Role</TableHead>
            <TableHead>Company</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!allAppliedJobs || allAppliedJobs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                You haven&apos;t applied to any job yet.
              </TableCell>
            </TableRow>
          ) : (
            allAppliedJobs.map((appliedJob) => {
              const status = (appliedJob?.status || "pending").toLowerCase();
              const statusClass =
                status === "rejected"
                  ? "bg-destructive text-white"
                  : status === "accepted"
                    ? "bg-emerald-600 text-white"
                    : "bg-secondary text-secondary-foreground";

              return (
                <TableRow key={appliedJob._id}>
                  <TableCell>{appliedJob?.createdAt?.split("T")[0] || "NA"}</TableCell>
                  <TableCell>{appliedJob?.job?.title || "Job unavailable"}</TableCell>
                  <TableCell>{appliedJob?.job?.company?.name || "Company unavailable"}</TableCell>
                  <TableCell className="text-right">
                    <Badge className={statusClass}>
                      {status.toUpperCase()}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default AppliedJobTable;
