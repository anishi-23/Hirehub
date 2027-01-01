import { setCompanies } from "@/state/actions";
import axios from "axios";
import { useEffect } from "react";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";

const useGetAllCompanies = () => {
  const dispatch = useHireHubDispatch();
  const { user } = useHireHubSelector((store) => store.auth);

  useEffect(() => {
    if (!user || user.role !== "recruiter") return;
    const controller = new AbortController();

    const fetchCompanies = async () => {
      try {
        const res = await axios.get("/api/company/getcompanies", {
          withCredentials: true,
          signal: controller.signal,
        });
        if (res.data?.success) {
          dispatch(setCompanies(res.data.companies || []));
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Failed to fetch companies:", error);
      }
    };

    fetchCompanies();
    return () => controller.abort();
  }, [dispatch, user?._id, user?.role]);
};

export default useGetAllCompanies;
