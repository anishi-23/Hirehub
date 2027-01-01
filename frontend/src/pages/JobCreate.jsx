import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useHireHubSelector } from "@/state/HireHubContext";
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import useGetAllCompanies from "@/hooks/useGetAllCompanies";
import axios from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useRouter } from "@/lib/navigation";

const PostJob = () => {
  useGetAllCompanies();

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

  const router = useRouter();
  const { user, initialized } = useHireHubSelector((store) => store.auth);
  const { companies } = useHireHubSelector((store) => store.company);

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
    if (!input.title.trim() || !input.description.trim() || !input.requirements.trim() ||
        input.salary === "" || !input.location.trim() || !input.jobType.trim() ||
        input.experience === "" || !input.companyId) {
      return toast.error("Please fill in all fields and select a company.");
    }
    try {
      setLoading(true);
      const res = await axios.post(
        "/api/job/postjob",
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
      toast.error(error?.response?.data?.message || "Failed to post job.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto my-8 flex w-full max-w-4xl justify-center px-5">
        <form
          onSubmit={submitHandler}
          className="w-full rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8"
        >
          <h1 className="mb-6 text-xl font-bold">Post New Job</h1>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="job-title">Title</Label>
              <Input
                id="job-title"
                type="text"
                name="title"
                value={input.title}
                onChange={changeEventHandler}
                placeholder="Enter job title"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-description">Description</Label>
              <Input
                id="job-description"
                type="text"
                name="description"
                value={input.description}
                onChange={changeEventHandler}
                placeholder="Brief job description"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-requirements">Requirements</Label>
              <Input
                id="job-requirements"
                type="text"
                name="requirements"
                value={input.requirements}
                onChange={changeEventHandler}
                placeholder="e.g., React, Node.js, MongoDB"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-salary">Salary (LPA)</Label>
              <Input
                id="job-salary"
                type="number"
                min="0"
                step="0.5"
                name="salary"
                value={input.salary}
                onChange={changeEventHandler}
                placeholder="e.g., 12"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-location">Location</Label>
              <Input
                id="job-location"
                type="text"
                name="location"
                value={input.location}
                onChange={changeEventHandler}
                placeholder="e.g., Bengaluru / Remote"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-type">Job Type</Label>
              <Input
                id="job-type"
                type="text"
                name="jobType"
                value={input.jobType}
                onChange={changeEventHandler}
                placeholder="Full-time, Internship"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-experience">Experience Level (yrs)</Label>
              <Input
                id="job-experience"
                type="number"
                min="0"
                name="experience"
                value={input.experience}
                onChange={changeEventHandler}
                placeholder="e.g., 2"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-position">No. of Positions</Label>
              <Input
                id="job-position"
                type="number"
                min="1"
                name="position"
                value={input.position}
                onChange={changeEventHandler}
              />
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
            <Button type="submit" disabled={companies.length === 0} className="my-6 w-full">
              Post New Job
            </Button>
          )}
          {companies.length === 0 && (
            <p className="my-2 text-center text-xs font-semibold text-destructive">
              * Please register a company first before posting a job.
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default PostJob;
