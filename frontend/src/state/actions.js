const action = (group, field) => (payload) => ({
  type: `${group}/${field}`,
  payload,
});

export const setLoading = action("auth", "loading");
export const setUser = action("auth", "user");
export const clearSession = () => ({ type: "auth/clearSession" });
export const setAllJobs = action("job", "allJobs");
export const setJobsLoading = action("job", "loading");
export const setSingleJob = action("job", "singleJob");
export const setAllAdminJobs = action("job", "allAdminJobs");
export const setSearchJobByText = action("job", "searchJobByText");
export const setAllAppliedJobs = action("job", "allAppliedJobs");
export const setSearchedQuery = action("job", "searchedQuery");
export const toggleSavedJob = (jobId) => ({ type: "job/toggleSavedJob", payload: jobId });
export const setSingleCompany = action("company", "singleCompany");
export const setCompanies = action("company", "companies");
export const setSearchCompanyByText = action("company", "searchCompanyByText");
export const setAllApplicants = action("application", "applicants");
