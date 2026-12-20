import { setAllAppliedJobs } from "@/state/actions";
import axios from "axios"
import { useEffect } from "react"
import { useHireHubDispatch } from "@/state/HireHubContext";

const useGetAppliedJobs = () => {
    const dispatch = useHireHubDispatch();

    useEffect(() => {
        const fetchAppliedJobs = async () => {
            try {
                const res = await axios.get("/api/application/getappliedjobs", { withCredentials: true });
                // console.log(res.data);
                // console.log(res.data.applications);

                if (res.data.success) {
                    dispatch(setAllAppliedJobs(res.data.applications));
                }
            } catch (error) {
                console.log(error);
            }
        }
        fetchAppliedJobs();
    }, [])
};
export default useGetAppliedJobs;