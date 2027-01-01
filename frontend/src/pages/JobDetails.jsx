import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "@/lib/navigation";
import axios from "axios";
import { setSingleJob } from "@/state/actions";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";

const JobDescription = () => {
  const { id: jobId } = useParams();
  const dispatch = useHireHubDispatch();
  const router = useRouter();

  const { singleJob } = useHireHubSelector((store) => store.job);
  const { user } = useHireHubSelector((store) => store.auth);

  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isApplied, setIsApplied] = useState(false);

  const applyJobHandler = async () => {
    if (!user) {
      toast.error("Please login first to apply for a job");
      router.push("/login");
      return;
    }
    if (user.role !== "student") {
      toast.error("Only student accounts can apply for jobs");
      return;
    }
    try {
      setApplying(true);
      const res = await axios.post(
        `/api/application/applyjob/${jobId}`,
        {},
        { withCredentials: true },
      );

      if (res.data?.success) {
        setIsApplied(true);
        const updatedSingleJob = {
          ...singleJob,
          applications: [
            ...(singleJob?.applications || []),
            { applicant: user._id },
          ],
        };
        dispatch(setSingleJob(updatedSingleJob));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setApplying(false);
    }
  };

  useEffect(() => {
    if (!jobId) return;
    if (String(jobId).startsWith("external-")) {
      setLoading(false);
      setErrorMessage("This is an external job listing. Open it directly from the Jobs or Browse page.");
      return;
    }

    const controller = new AbortController();

    const fetchSingleJob = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        const res = await axios.get(`/api/job/getjobbyid/${jobId}`, {
          withCredentials: true,
          signal: controller.signal,
        });

        if (res.data?.success) {
          dispatch(setSingleJob(res.data.job));
          const applied = (res.data.job.applications || []).some(
            (application) => String(application?.applicant?._id || application?.applicant) === String(user?._id),
          );
          setIsApplied(Boolean(user?._id && applied));
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        setErrorMessage(error?.response?.data?.message || "Could not load job details.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSingleJob();
    return () => controller.abort();
  }, [jobId, dispatch, user?._id]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto my-8 max-w-5xl px-5">
        <Button variant="ghost" className="mb-4" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" /> Back
        </Button>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-border bg-card py-20 text-muted-foreground">
            <Loader2 className="mr-2 size-5 animate-spin" /> Loading job details...
          </div>
        ) : errorMessage || !singleJob ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-muted-foreground">
            {errorMessage || "Job not found."}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
            {/* Header */}
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
              <div>
                {singleJob?.company?.name && (
                  <p className="mb-1 text-sm font-medium text-primary">{singleJob.company.name}</p>
                )}
                <h1 className="text-2xl font-bold">{singleJob?.title}</h1>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    {singleJob?.position} {singleJob?.position === 1 ? "Position" : "Positions"}
                  </Badge>
                  <Badge variant="outline">{singleJob?.jobType}</Badge>
                  <Badge className="bg-primary text-primary-foreground">
                    {singleJob?.salary} LPA
                  </Badge>
                </div>
              </div>

              <Button
                onClick={!isApplied ? applyJobHandler : undefined}
                disabled={isApplied || applying || user?.role === "recruiter"}
                variant={isApplied ? "secondary" : "default"}
              >
                {applying ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" /> Applying...
                  </>
                ) : isApplied ? (
                  "Already Applied"
                ) : user?.role === "recruiter" ? (
                  "Recruiter Account"
                ) : (
                  "Apply Now"
                )}
              </Button>
            </div>

            {/* Divider */}
            <h2 className="mt-6 border-b border-border py-4 font-medium">
              Job Description
            </h2>

            {/* Job Details */}
            <div className="mt-4 space-y-3">
              <Detail label="Role" value={singleJob?.title} />
              <Detail label="Location" value={singleJob?.location} />
              <Detail label="Description" value={singleJob?.description} />
              <Detail label="Experience" value={`${singleJob?.experienceLevel} yrs`} />
              <Detail label="Salary" value={`${singleJob?.salary} LPA`} />
              <Detail label="Total Applicants" value={singleJob?.applications?.length || 0} />
              <Detail label="Posted Date" value={singleJob?.createdAt?.split("T")[0]} />
              {singleJob?.requirements?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <h3 className="font-bold">Requirements:</h3>
                  {singleJob.requirements.map((req, idx) => (
                    <Badge key={`${req}-${idx}`} variant="outline">
                      {req}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Detail = ({ label, value }) => (
  <div className="flex flex-col gap-1 sm:flex-row sm:gap-2">
    <h3 className="shrink-0 font-bold">{label}:</h3>
    <span className="font-normal text-muted-foreground">{value}</span>
  </div>
);

export default JobDescription;
