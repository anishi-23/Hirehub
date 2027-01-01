import { useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { LogOut, User2 } from "lucide-react";
import { useRouter } from "@/lib/navigation";
import { Link } from "react-router-dom";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import axios from "axios";
import { clearSession } from "@/state/actions";
import { toast } from "sonner";

const Navbar = ({ transparentOnTop = false }) => {
  const { user } = useHireHubSelector((store) => store.auth);
  const dispatch = useHireHubDispatch();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!transparentOnTop) {
      setScrolled(true);
      return;
    }
    const handleScroll = () => {
      setScrolled(window.scrollY > 120);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [transparentOnTop]);

  const logoutHandler = async () => {
    try {
      const res = await axios.get("/api/user/logout", { withCredentials: true });
      dispatch(clearSession());
      router.push("/");
      if (res.data?.success) {
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error(error);
      dispatch(clearSession());
      router.push("/");
      toast.error(error?.response?.data?.message || "Failed to log out cleanly.");
    }
  };

  const navLinks =
    user && user.role === "recruiter"
      ? [
          { label: "Companies", to: "/admin/companies" },
          { label: "Jobs", to: "/admin/jobs" },
          { label: "Post a job", to: "/admin/jobs/create" },
        ]
      : [
          { label: "Jobs", to: "/jobs" },
          { label: "Browse", to: "/browse" },
          { label: "Employers", to: "/signup" },
          ...(user ? [{ label: "Profile", to: "/profile" }] : []),
        ];

  const isFloatingPill = !transparentOnTop || scrolled;

  return (
    <header
      className={
        transparentOnTop
          ? `fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
              isFloatingPill ? "px-4 pt-4" : "px-6 pt-5 md:px-10"
            }`
          : "sticky top-0 z-40 px-4 pt-4"
      }
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
          isFloatingPill
            ? "max-w-[1060px] rounded-2xl border border-black/5 bg-white px-4 py-2.5 text-[#0e1116] shadow-[0_14px_40px_rgba(0,0,0,0.35)]"
            : "max-w-[1380px] bg-transparent py-1 text-white"
        }`}
      >
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center" aria-label="HireHub home">
          {isFloatingPill ? (
            <span className="grid size-10 place-items-center rounded-xl bg-[#d8ff5c] text-[#0e1116] shadow-xs transition hover:bg-[#c7f044]">
              <span className="hirehub-display text-2xl font-black italic leading-none tracking-tighter">
                H
              </span>
            </span>
          ) : (
            <span className="hirehub-display text-3xl font-black italic tracking-tight text-[#d8ff5c]">
              HireHub
            </span>
          )}
        </Link>

        {/* Center nav links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`text-sm font-medium transition-colors ${
                isFloatingPill
                  ? "text-[#1e232c] hover:text-black"
                  : "text-white/90 hover:text-[#d8ff5c]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          {!user ? (
            <>
              <Button
                variant="outline"
                asChild
                className={
                  isFloatingPill
                    ? "h-10 rounded-xl border-neutral-300 bg-white px-5 text-sm font-semibold text-[#0e1116] hover:bg-neutral-100 hover:text-[#0e1116]"
                    : "h-10 rounded-xl border-white/45 bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
                }
              >
                <Link to="/login">Log in</Link>
              </Button>
              <Button
                asChild
                className={
                  isFloatingPill
                    ? "h-10 rounded-xl bg-[#0e1116] px-5 text-sm font-semibold text-white hover:bg-neutral-800"
                    : "h-10 rounded-xl bg-[#d8ff5c] px-5 text-sm font-semibold text-[#0e1116] hover:bg-[#c7f044]"
                }
              >
                <Link to="/signup">Sign up</Link>
              </Button>
            </>
          ) : (
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Open account menu"
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8ff5c]"
                >
                  <Avatar className="size-10 cursor-pointer ring-2 ring-[#d8ff5c]/70">
                    <AvatarImage
                      src={user?.profile?.profilePhoto || undefined}
                      alt={user?.fullname || "User profile"}
                    />
                    <AvatarFallback className="bg-[#d8ff5c] font-bold text-[#0e1116]">
                      {user?.fullname?.slice(0, 1)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 border-white/10 bg-[#14171d] text-white">
                <div className="flex items-center gap-3">
                  <Avatar className="ring-2 ring-[#d8ff5c]/50">
                    <AvatarImage
                      src={user?.profile?.profilePhoto || undefined}
                      alt={user?.fullname || "User profile"}
                    />
                    <AvatarFallback className="bg-[#d8ff5c] font-bold text-[#0e1116]">
                      {user?.fullname?.slice(0, 1)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h4 className="truncate font-semibold">{user?.fullname}</h4>
                    <p className="truncate text-xs text-muted-foreground">
                      {user?.profile?.bio || user?.email}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-3">
                  {user?.role === "student" && (
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white/90 hover:bg-white/5 hover:text-[#d8ff5c]"
                    >
                      <User2 className="size-4" />
                      <span>View Profile</span>
                    </Link>
                  )}
                  <Link
                    to={user?.role === "recruiter" ? "/admin/jobs" : "/jobs"}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white/90 hover:bg-white/5 hover:text-[#d8ff5c] md:hidden"
                  >
                    <span>{user?.role === "recruiter" ? "Manage Jobs" : "Explore Jobs"}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={logoutHandler}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-white/90 hover:bg-white/5 hover:text-red-400"
                  >
                    <LogOut className="size-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
