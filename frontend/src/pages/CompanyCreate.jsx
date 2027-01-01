import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useRouter } from "@/lib/navigation";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { setSingleCompany } from "@/state/actions";

const CompanyCreate = () => {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(false);

  const { user, initialized } = useHireHubSelector((store) => store.auth);
  const dispatch = useHireHubDispatch();

  useEffect(() => {
    if (initialized && (!user || user.role !== "recruiter")) {
      router.push(user ? "/" : "/login");
    }
  }, [initialized, user, router]);

  const registerNewCompany = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login first to create a company");
      router.push("/login");
      return;
    }
    const trimmed = companyName.trim();
    if (!trimmed) {
      toast.error("Company name is required");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(
        "/api/company/register",
        { companyName: trimmed },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );

      if (res?.data?.success) {
        dispatch(setSingleCompany(res.data.company));
        toast.success(res.data.message);
        router.push(`/admin/companies/${res.data.company._id}`);
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <form onSubmit={registerNewCompany} className="mx-auto max-w-4xl px-5">
        <div className="my-10">
          <h1 className="text-2xl font-bold">Your Company Name</h1>
          <p className="text-muted-foreground">
            What would you like to name your company? You can change this later.
          </p>
        </div>

        <Label htmlFor="company-name">Company Name</Label>
        <Input
          id="company-name"
          type="text"
          className="my-2"
          placeholder="e.g. Northstar Labs"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
        />
        <div className="my-10 flex items-center gap-2">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/companies")}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CompanyCreate;
