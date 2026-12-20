import { Route, Routes } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import AdminCompanies from "@/pages/AdminCompanies";
import CompanyCreate from "@/pages/CompanyCreate";
import CompanyDetails from "@/pages/CompanyDetails";
import AdminJobs from "@/pages/AdminJobs";
import JobCreate from "@/pages/JobCreate";
import JobUpdate from "@/pages/JobUpdate";
import JobApplicants from "@/pages/JobApplicants";
import Browse from "@/pages/Browse";
import JobDetails from "@/pages/JobDetails";
import Jobs from "@/pages/Jobs";
import Profile from "@/pages/Profile";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/admin/companies" element={<AdminCompanies />} />
      <Route path="/admin/companies/create" element={<CompanyCreate />} />
      <Route path="/admin/companies/:id" element={<CompanyDetails />} />
      <Route path="/admin/jobs" element={<AdminJobs />} />
      <Route path="/admin/jobs/create" element={<JobCreate />} />
      <Route path="/admin/jobs/update/:id" element={<JobUpdate />} />
      <Route path="/admin/jobs/:id/applicants" element={<JobApplicants />} />
      <Route path="/browse" element={<Browse />} />
      <Route path="/description/:id" element={<JobDetails />} />
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
