import { setAllAppliedJobs } from "@/state/actions";
import axios from "axios";
import { useEffect } from "react";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";

const useGetAppliedJobs = () => {
  const dispatch = useHireHubDispatch();
  const { user } = useHireHubSelector((store) => store.auth);

  useEffect(() => {
    if (!user || user.role !== "student") return;
    const controller = new AbortController();

    const fetchAppliedJobs = async () => {
      try {
        const res = await axios.get("/api/application/getappliedjobs", {
          withCredentials: true,
          signal: controller.signal,
        });
        if (res.data?.success) {
          dispatch(setAllAppliedJobs(res.data.applications || []));
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Failed to fetch applied jobs:", error);
      }
    };

    fetchAppliedJobs();
    return () => controller.abort();
  }, [dispatch, user?._id, user?.role]);
};

export default useGetAppliedJobs;
