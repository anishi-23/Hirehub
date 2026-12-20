import { setCompanies} from '@/state/actions'
import axios from 'axios'
import { useEffect } from 'react'
import { useHireHubDispatch } from "@/state/HireHubContext";

const useGetAllCompanies = () => {
    const dispatch = useHireHubDispatch();
    useEffect(()=>{
        const fetchCompanies = async () => {
            try {
                const res = await axios.get("/api/company/getcompanies",{withCredentials:true});
                // console.log(res);
                if(res.data.success){
                    dispatch(setCompanies(res.data.companies));
                }
            } catch (error) {
                console.log(error);
            }
        }
        fetchCompanies();
    },[])
}

export default useGetAllCompanies