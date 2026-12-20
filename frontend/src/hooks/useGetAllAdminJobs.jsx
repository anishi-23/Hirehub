import { setAllAdminJobs } from '@/state/actions'
import axios from 'axios'
import { useEffect } from 'react'
import { useHireHubDispatch } from "@/state/HireHubContext";

const useGetAllAdminJobs = () => {
    const dispatch = useHireHubDispatch();
    useEffect(()=>{
        const fetchAllAdminJobs = async () => {
            try {
                const res = await axios.get("/api/job/getadminjobs",{withCredentials:true});
                // console.log(res);
                
                if(res.data.success){
                    dispatch(setAllAdminJobs(res.data.jobs));
                }
            } catch (error) {
                console.log(error);
            }
        }
        fetchAllAdminJobs();
    },[])
}

export default useGetAllAdminJobs