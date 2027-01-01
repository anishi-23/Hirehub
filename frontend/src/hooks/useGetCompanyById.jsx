import { setSingleCompany } from "@/state/actions";
import axios from "axios";
import { useEffect } from "react";
import { useHireHubDispatch } from "@/state/HireHubContext";

const useGetCompanyById = (companyId) => {
  const dispatch = useHireHubDispatch();

  useEffect(() => {
    if (!companyId) return;
    const controller = new AbortController();

    const fetchSingleCompany = async () => {
      try {
        dispatch(setSingleCompany(null));
        const res = await axios.get(`/api/company/getcompanybyid/${companyId}`, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (res.data?.success) {
          dispatch(setSingleCompany(res.data.company));
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Failed to fetch company:", error);
      }
    };

    fetchSingleCompany();
    return () => controller.abort();
  }, [companyId, dispatch]);
};

export default useGetCompanyById;
