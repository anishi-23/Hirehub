import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import ApplicantsTable from "@/components/admin/ApplicantsTable";
import axios from "axios";
import { useParams, useRouter } from "@/lib/navigation";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { setAllApplicants } from "@/state/actions";
import { Loader2 } from "lucide-react";

const Applicants = () => {
  const params = useParams();
  const router = useRouter();
  const dispatch = useHireHubDispatch();
  const { user, initialized } = useHireHubSelector((store) => store.auth);
  const { applicants } = useHireHubSelector((store) => store.application);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialized && (!user || user.role !== "recruiter")) {
      router.push(user ? "/" : "/login");
    }
  }, [initialized, user, router]);

  useEffect(() => {
    if (!params.id || !user || user.role !== "recruiter") return;
    const controller = new AbortController();

    const fetchAllApplicants = async () => {
      try {
        setLoading(true);
        dispatch(setAllApplicants(null));
        const res = await axios.get(`/api/application/applicants/${params.id}`, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (res.data?.success) {
          dispatch(setAllApplicants(res.data.job));
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Failed to fetch applicants:", error);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAllApplicants();
    return () => controller.abort();
  }, [params.id, dispatch, user?._id, user?.role]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <h1 className="mb-5 text-xl font-bold">
          Applicants ({applicants?.applications?.length || 0})
        </h1>
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="mr-2 size-5 animate-spin" /> Loading applicants...
          </div>
        ) : (
          <ApplicantsTable />
        )}
      </div>
    </div>
  );
};

export default Applicants;
