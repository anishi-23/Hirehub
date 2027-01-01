import { useState } from "react";
import { useRouter } from "@/lib/navigation";
import axios from "axios";
import { toast } from "sonner";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import { setLoading, setUser } from "@/state/actions";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/shared/Navbar";

const Login = () => {
  const [input, setInput] = useState({
    email: "",
    password: "",
    role: "student",
  });
  const { loading } = useHireHubSelector((store) => store.auth);

  const dispatch = useHireHubDispatch();
  const router = useRouter();

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!input.email || !input.password || !input.role) {
      return toast.error("Please enter your email, password, and role");
    }
    try {
      dispatch(setLoading(true));
      const res = await axios.post("/api/user/login", input, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      if (res.data?.success) {
        dispatch(setUser(res.data.user));
        toast.success(res.data.message);
        router.push(res.data.user?.role === "recruiter" ? "/admin/companies" : "/");
      }
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message || "Something went wrong. Please try again.",
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="hirehub-hero-mesh min-h-screen bg-[#0e1116]">
      <Navbar />

      <div className="mx-auto flex max-w-7xl items-center justify-center px-5 py-10">
        <form
          onSubmit={submitHandler}
          className="my-6 w-full max-w-md rounded-2xl border border-white/15 bg-[#14171d]/95 p-7 shadow-2xl backdrop-blur-xl"
        >
          <h1 className="hirehub-display mb-1 text-4xl font-extrabold uppercase tracking-tight text-white">
            Welcome back
          </h1>
          <p className="mb-6 text-sm text-[#96a0ae]">Log in to continue your job search on HireHub.</p>
          <div className="my-3 space-y-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              value={input.email}
              name="email"
              onChange={changeEventHandler}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className="my-3 space-y-1.5">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              value={input.password}
              name="password"
              onChange={changeEventHandler}
              placeholder="********"
              autoComplete="current-password"
            />
          </div>

          <div className="my-5">
            <Label className="mb-2 block">Account role</Label>
            <RadioGroup
              value={input.role}
              onValueChange={(role) => setInput((prev) => ({ ...prev, role }))}
              className="flex items-center gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="student" id="login-role-student" />
                <Label htmlFor="login-role-student" className="cursor-pointer font-normal">
                  Student
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="recruiter" id="login-role-recruiter" />
                <Label htmlFor="login-role-recruiter" className="cursor-pointer font-normal">
                  Recruiter
                </Label>
              </div>
            </RadioGroup>
          </div>

          {loading ? (
            <Button type="button" disabled className="my-4 w-full">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
            </Button>
          ) : (
            <Button type="submit" className="my-4 w-full">
              Login
            </Button>
          )}
          <span className="text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </span>
        </form>
      </div>
    </div>
  );
};

export default Login;
