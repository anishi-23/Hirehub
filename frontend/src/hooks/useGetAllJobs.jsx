import { setAllJobs, setJobsLoading } from "@/state/actions";
import axios from "axios";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";

const useGetAllJobs = () => {
  const dispatch = useHireHubDispatch();
  const { searchedQuery } = useHireHubSelector((store) => store.job);
  const warnedRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAllJobs = async () => {
      try {
        dispatch(setJobsLoading(true));
        const res = await axios.get("/api/job/getalljobs", {
          params: searchedQuery ? { keyword: searchedQuery } : {},
          withCredentials: true,
          signal: controller.signal,
        });
        if (res.data?.success) {
          dispatch(setAllJobs(res.data.jobs || []));
          if (res.data.externalSearchWarning && !warnedRef.current) {
            warnedRef.current = true;
            toast.warning(res.data.externalSearchWarning);
          }
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Failed to fetch jobs:", error);
      } finally {
        if (!controller.signal.aborted) {
          dispatch(setJobsLoading(false));
        }
      }
    };

    fetchAllJobs();
    return () => controller.abort();
  }, [dispatch, searchedQuery]);
};

export default useGetAllJobs;
