import { useEffect } from "react";
import HeroSection from "@/components/HeroSection";
import LatestJobs from "@/components/LatestJobs";
import HiringEmployers from "@/components/HiringEmployers";
import FeatureShowcase from "@/components/FeatureShowcase";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { useHireHubSelector } from "@/state/HireHubContext";
import { useRouter } from "@/lib/navigation";

export default function Home() {
  const router = useRouter();
  const { user } = useHireHubSelector((store) => store.auth);

  useGetAllJobs();

  useEffect(() => {
    if (user?.role === "recruiter") {
      router.push("/admin/companies");
    }
  }, [user?.role, router]);

  return (
    <div className="min-h-screen bg-[#0e1116] text-white">
      <Navbar transparentOnTop />
      <HeroSection />
      <LatestJobs />
      <HiringEmployers />
      <FeatureShowcase />
      <Footer />
    </div>
  );
}
