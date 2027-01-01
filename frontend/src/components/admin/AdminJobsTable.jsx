import { useMemo } from "react";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Edit2, Eye, MoreHorizontal } from "lucide-react";
import { useHireHubSelector } from "@/state/HireHubContext";
import { useRouter } from "@/lib/navigation";

const AdminJobsTable = () => {
  const { allAdminJobs, searchJobByText } = useHireHubSelector((store) => store.job);
  const router = useRouter();

  const filterJobs = useMemo(() => {
    const query = (searchJobByText || "").trim().toLowerCase();
    return (allAdminJobs || []).filter((job) => {
      if (!query) return true;
      return (
        job?.title?.toLowerCase().includes(query) ||
        job?.company?.name?.toLowerCase().includes(query)
      );
    });
  }, [allAdminJobs, searchJobByText]);

  return (
    <div>
      <Table>
        <TableCaption>A list of your recent posted jobs</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Company Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filterJobs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                No jobs posted yet.
              </TableCell>
            </TableRow>
          ) : (
            filterJobs.map((job) => (
              <TableRow key={job._id}>
                <TableCell>{job?.company?.name || "Company unavailable"}</TableCell>
                <TableCell>{job?.title}</TableCell>
                <TableCell>{job?.createdAt?.split("T")[0] || "NA"}</TableCell>
                <TableCell className="text-right">
                  <Popover>
                    <PopoverTrigger aria-label="Job actions">
                      <MoreHorizontal className="inline-block cursor-pointer" />
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-36">
                      <button
                        type="button"
                        onClick={() => router.push(`/admin/jobs/update/${job._id}`)}
                        className="flex w-full items-center gap-2 cursor-pointer text-sm"
                      >
                        <Edit2 className="w-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => router.push(`/admin/jobs/${job._id}/applicants`)}
                        className="mt-2 flex w-full items-center gap-2 cursor-pointer text-sm"
                      >
                        <Eye className="w-4" />
                        <span>Applicants</span>
                      </button>
                    </PopoverContent>
                  </Popover>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default AdminJobsTable;
