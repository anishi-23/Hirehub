import { setAllAdminJobs } from "@/state/actions";
import axios from "axios";
import { useEffect } from "react";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";

const useGetAllAdminJobs = () => {
  const dispatch = useHireHubDispatch();
  const { user } = useHireHubSelector((store) => store.auth);

  useEffect(() => {
    if (!user || user.role !== "recruiter") return;
    const controller = new AbortController();

    const fetchAllAdminJobs = async () => {
      try {
        const res = await axios.get("/api/job/getadminjobs", {
          withCredentials: true,
          signal: controller.signal,
        });
        if (res.data?.success) {
          dispatch(setAllAdminJobs(res.data.jobs || []));
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Failed to fetch admin jobs:", error);
      }
    };

    fetchAllAdminJobs();
    return () => controller.abort();
  }, [dispatch, user?._id, user?.role]);
};

export default useGetAllAdminJobs;
