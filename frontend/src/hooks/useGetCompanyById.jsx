import { setSingleCompany } from '@/state/actions'
// import { setAllJobs } from '@/state/actions'
 
import axios from 'axios'
import { useEffect } from 'react'
import { useHireHubDispatch } from "@/state/HireHubContext";

const useGetCompanyById = (companyId) => {
    const dispatch = useHireHubDispatch();
    useEffect(()=>{
        const fetchSingleCompany = async () => {
            try {
                
                const res = await axios.get(`/api/company/getcompanybyid/${companyId}`,{withCredentials:true});
                console.log(res.data.company);
                if(res.data.success){
                    dispatch(setSingleCompany(res.data.company));
                }
            } catch (error) {
                // console.log(error);
            }
        }
        fetchSingleCompany();
    },[companyId, dispatch])
}

export default useGetCompanyById