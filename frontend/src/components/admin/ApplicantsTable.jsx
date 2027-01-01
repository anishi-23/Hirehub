import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Badge } from "../ui/badge";
import { MoreHorizontal } from "lucide-react";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { setAllApplicants } from "@/state/actions";
import { toast } from "sonner";
import axios from "axios";

const shortlistingStatus = ["Accepted", "Rejected"];

const ApplicantsTable = () => {
  const { applicants } = useHireHubSelector((store) => store.application);
  const dispatch = useHireHubDispatch();

  const statusHandler = async (status, id) => {
    try {
      const res = await axios.put(
        `/api/application/updatestatus/${id}`,
        { status },
        { withCredentials: true },
      );
      if (res.data?.success) {
        const updatedStatus = res.data.status || status.toLowerCase();
        dispatch(
          setAllApplicants({
            ...applicants,
            applications: (applicants?.applications || []).map((app) =>
              app._id === id ? { ...app, status: updatedStatus } : app,
            ),
          }),
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update application status.");
    }
  };

  const rows = applicants?.applications || [];

  return (
    <div>
      <Table>
        <TableCaption>A list of your recent applicants</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Full Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Resume</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">
                No applicants for this job yet.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((item) => {
              const status = (item?.status || "pending").toLowerCase();
              const statusClass =
                status === "rejected"
                  ? "bg-destructive text-white"
                  : status === "accepted"
                    ? "bg-emerald-600 text-white"
                    : "bg-secondary text-secondary-foreground";

              return (
                <TableRow key={item._id}>
                  <TableCell>{item?.applicant?.fullname || "NA"}</TableCell>
                  <TableCell>{item?.applicant?.email || "NA"}</TableCell>
                  <TableCell>{item?.applicant?.phoneNumber || "NA"}</TableCell>
                  <TableCell>
                    {item?.applicant?.profile?.resume ? (
                      <a
                        className="cursor-pointer text-primary hover:underline"
                        href={item.applicant.profile.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.applicant.profile.resumeOriginalName || "Resume"}
                      </a>
                    ) : (
                      <span>NA</span>
                    )}
                  </TableCell>
                  <TableCell>{item?.createdAt?.split("T")[0] || "NA"}</TableCell>
                  <TableCell>
                    <Badge className={statusClass}>{status.toUpperCase()}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Popover>
                      <PopoverTrigger aria-label="Update applicant status">
                        <MoreHorizontal className="inline-block cursor-pointer" />
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-32">
                        {shortlistingStatus.map((label) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => statusHandler(label, item._id)}
                            className="flex w-full items-center py-1.5 text-sm cursor-pointer hover:text-primary"
                          >
                            {label}
                          </button>
                        ))}
                      </PopoverContent>
                    </Popover>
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

export default ApplicantsTable;
