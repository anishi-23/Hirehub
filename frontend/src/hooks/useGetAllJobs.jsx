import { setAllJobs } from '@/state/actions'
import axios from 'axios'
import { useEffect } from 'react'
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";

const useGetAllJobs = () => {

    const dispatch = useHireHubDispatch();
    const {searchedQuery} = useHireHubSelector(store=>store.job);

    useEffect(() => {
        const fetchAllJobs = async () => {
            try {
                const res = await axios.get(`/api/job/getalljobs?keyword=${searchedQuery}`,{withCredentials:true});
                // const res = await axios.get("/api/job/getalljobs", { withCredentials: true });
                // console.log(res);

                if (res.data.success) {
                    dispatch(setAllJobs(res.data.jobs));
                }
            } catch (error) {
                console.log(error);
            }
        }
        fetchAllJobs();
    }, [])

}

export default useGetAllJobs