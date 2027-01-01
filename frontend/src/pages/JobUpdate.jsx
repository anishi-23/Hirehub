import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import axios from "axios";
import { useParams, useRouter } from "@/lib/navigation";
import { toast } from "sonner";
import { useHireHubSelector } from "@/state/HireHubContext";
import useGetJobById from "@/hooks/useGetJobById";
import useGetAllCompanies from "@/hooks/useGetAllCompanies";

const JobUpdatePage = () => {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  useGetAllCompanies();
  useGetJobById(id);

  const { user, initialized } = useHireHubSelector((store) => store.auth);
  const { singleJob } = useHireHubSelector((store) => store.job);
  const { companies } = useHireHubSelector((store) => store.company);

  const [input, setInput] = useState({
    title: "",
    description: "",
    requirements: "",
    salary: "",
    location: "",
    jobType: "",
    experience: "",
    position: 1,
    companyId: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialized && (!user || user.role !== "recruiter")) {
      router.push(user ? "/" : "/login");
    }
  }, [initialized, user, router]);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const selectChangeHandler = (companyId) => {
    setInput({ ...input, companyId });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.put(
        `/api/job/updatejob/${id}`,
        {
          ...input,
          salary: Number(input.salary),
          experience: Number(input.experience),
          position: Number(input.position),
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );

      if (res.data?.success) {
        toast.success(res.data.message);
        router.push("/admin/jobs");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (singleJob && String(singleJob._id) === String(id)) {
      setInput({
        title: singleJob.title || "",
        description: singleJob.description || "",
        requirements: Array.isArray(singleJob.requirements) ? singleJob.requirements.join(", ") : "",
        salary: singleJob.salary ?? "",
        location: singleJob.location || "",
        jobType: singleJob.jobType || "",
        experience: singleJob.experienceLevel ?? "",
        position: singleJob.position ?? 1,
        companyId: singleJob.company?._id || singleJob.company || "",
      });
    }
  }, [singleJob, id]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto my-10 max-w-4xl px-5">
        <form onSubmit={submitHandler} className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              className="flex items-center gap-2 font-semibold text-muted-foreground"
              onClick={() => router.push("/admin/jobs")}
            >
              <ArrowLeft className="size-4" /> Back
            </Button>
            <h1 className="text-xl font-bold">Update Job</h1>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="update-job-title">Title</Label>
              <Input id="update-job-title" type="text" name="title" value={input.title} onChange={changeEventHandler} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="update-job-description">Description</Label>
              <Input id="update-job-description" type="text" name="description" value={input.description} onChange={changeEventHandler} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="update-job-requirements">Requirements</Label>
              <Input
                id="update-job-requirements"
                type="text"
                name="requirements"
                value={input.requirements}
                onChange={changeEventHandler}
                placeholder="e.g., React, Node.js"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="update-job-salary">Salary (LPA)</Label>
              <Input id="update-job-salary" type="number" min="0" step="0.5" name="salary" value={input.salary} onChange={changeEventHandler} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="update-job-location">Location</Label>
              <Input id="update-job-location" type="text" name="location" value={input.location} onChange={changeEventHandler} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="update-job-type">Job Type</Label>
              <Input id="update-job-type" type="text" name="jobType" value={input.jobType} onChange={changeEventHandler} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="update-job-experience">Experience Level (yrs)</Label>
              <Input id="update-job-experience" type="number" min="0" name="experience" value={input.experience} onChange={changeEventHandler} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="update-job-position">Number of Positions</Label>
              <Input id="update-job-position" type="number" min="1" name="position" value={input.position} onChange={changeEventHandler} />
            </div>
            {companies.length > 0 && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Company</Label>
                <Select value={input.companyId} onValueChange={selectChangeHandler}>
                  <SelectTrigger className="w-full sm:w-[240px]">
                    <SelectValue placeholder="Select a Company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {companies.map((company) => (
                        <SelectItem key={company._id} value={company._id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {loading ? (
            <Button type="button" disabled className="my-6 w-full">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
            </Button>
          ) : (
            <Button type="submit" className="my-6 w-full">
              Update Job
            </Button>
          )}
        </form>
      </div>
    </div>
  );
};

export default JobUpdatePage;
