import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { useParams, useRouter } from "@/lib/navigation";
import { toast } from "sonner";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { setSingleCompany } from "@/state/actions";
import useGetCompanyById from "@/hooks/useGetCompanyById";

const CompanySetup = () => {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const dispatch = useHireHubDispatch();

  useGetCompanyById(id);

  const { user, initialized } = useHireHubSelector((store) => store.auth);
  const { singleCompany } = useHireHubSelector((store) => store.company);

  const [input, setInput] = useState({
    name: "",
    description: "",
    website: "",
    location: "",
    file: null,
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

  const changeFileHandler = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > 10_000_000) {
      toast.error("File size cannot exceed 10MB");
      e.target.value = "";
      return;
    }
    setInput({ ...input, file });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", input.name);
    formData.append("description", input.description);
    formData.append("website", input.website);
    formData.append("location", input.location);
    if (input.file) formData.append("file", input.file);

    try {
      setLoading(true);
      const res = await axios.put(`/api/company/updatecompany/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (res.data?.success) {
        dispatch(setSingleCompany(res.data.company));
        toast.success(res.data.message);
        router.push("/admin/companies");
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (singleCompany && String(singleCompany._id) === String(id)) {
      setInput({
        name: singleCompany.name || "",
        description: singleCompany.description || "",
        website: singleCompany.website || "",
        location: singleCompany.location || "",
        file: null,
      });
    }
  }, [singleCompany, id]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto my-10 max-w-xl px-5">
        <form onSubmit={submitHandler} className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <Button
              type="button"
              onClick={() => router.push("/admin/companies")}
              variant="outline"
              className="flex items-center gap-2 font-semibold text-muted-foreground"
            >
              <ArrowLeft className="size-4" />
              <span>Back</span>
            </Button>
            <h1 className="text-xl font-bold">Company Setup</h1>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="company-setup-name">Company Name</Label>
              <Input
                id="company-setup-name"
                type="text"
                name="name"
                value={input.name}
                onChange={changeEventHandler}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company-setup-description">Description</Label>
              <Input
                id="company-setup-description"
                type="text"
                name="description"
                value={input.description}
                onChange={changeEventHandler}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company-setup-website">Website</Label>
              <Input
                id="company-setup-website"
                type="text"
                name="website"
                value={input.website}
                onChange={changeEventHandler}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company-setup-location">Location</Label>
              <Input
                id="company-setup-location"
                type="text"
                name="location"
                value={input.location}
                onChange={changeEventHandler}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="company-setup-logo">Logo</Label>
              <Input id="company-setup-logo" type="file" accept="image/*" onChange={changeFileHandler} />
            </div>
          </div>

          {loading ? (
            <Button type="button" disabled className="my-6 w-full">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
            </Button>
          ) : (
            <Button type="submit" className="my-6 w-full">
              Update
            </Button>
          )}
        </form>
      </div>
    </div>
  );
};

export default CompanySetup;
