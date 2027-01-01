import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/lib/navigation";
import CompaniesTable from "@/components/admin/CompaniesTable";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import useGetAllCompanies from "@/hooks/useGetAllCompanies";
import { setSearchCompanyByText } from "@/state/actions";

const Companies = () => {
  useGetAllCompanies();
  const [input, setInput] = useState("");
  const router = useRouter();
  const dispatch = useHireHubDispatch();
  const { user, initialized } = useHireHubSelector((store) => store.auth);

  useEffect(() => {
    if (initialized && (!user || user?.role !== "recruiter")) {
      router.push(user ? "/" : "/login");
    }
  }, [initialized, user, router]);

  useEffect(() => {
    dispatch(setSearchCompanyByText(input));
  }, [input, dispatch]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto my-10 max-w-6xl px-5">
        <div className="my-5 flex items-center justify-between gap-4">
          <Input
            className="w-full max-w-xs"
            placeholder="Filter by name"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button onClick={() => router.push("/admin/companies/create")}>
            New Company
          </Button>
        </div>
        <CompaniesTable />
      </div>
    </div>
  );
};

export default Companies;
