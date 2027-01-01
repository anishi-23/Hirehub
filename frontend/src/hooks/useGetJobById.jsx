import { setSingleJob } from "@/state/actions";
import axios from "axios";
import { useEffect } from "react";
import { useHireHubDispatch } from "@/state/HireHubContext";

const useGetJobById = (jobId) => {
  const dispatch = useHireHubDispatch();

  useEffect(() => {
    if (!jobId || String(jobId).startsWith("external-")) return;
    const controller = new AbortController();

    const fetchSingleJob = async () => {
      try {
        dispatch(setSingleJob(null));
        const res = await axios.get(`/api/job/getjobbyid/${jobId}`, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (res.data?.success) {
          dispatch(setSingleJob(res.data.job));
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Failed to fetch job:", error);
      }
    };

    fetchSingleJob();
    return () => controller.abort();
  }, [jobId, dispatch]);
};

export default useGetJobById;
