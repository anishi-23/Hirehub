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
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Navbar from "@/components/shared/Navbar";

const Signup = () => {
  const [input, setInput] = useState({
    fullname: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "student",
  });
  const [file, setFile] = useState(null);
  const { loading } = useHireHubSelector((store) => store.auth);
  const dispatch = useHireHubDispatch();
  const router = useRouter();

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const changeFileHandler = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 10_000_000) {
        toast.error("File size cannot exceed 10MB");
        e.target.value = "";
        return;
      }
      setFile(selectedFile);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!input.fullname || !input.email || !input.phoneNumber || !input.password || !input.role) {
      return toast.error("Please fill all required fields");
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(input.phoneNumber.trim())) {
      return toast.error("Please enter a valid phone number");
    }
    if (input.password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }

    const formData = new FormData();
    formData.append("fullname", input.fullname.trim());
    formData.append("email", input.email.trim());
    formData.append("phoneNumber", input.phoneNumber.trim());
    formData.append("password", input.password);
    formData.append("role", input.role);
    if (file) formData.append("file", file);

    try {
      dispatch(setLoading(true));
      const res = await axios.post("/api/user/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (res.data?.success) {
        dispatch(setUser(res.data.user));
        toast.success(res.data.message);
        router.push(res.data.user?.role === "recruiter" ? "/admin/companies" : "/");
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="hirehub-hero-mesh min-h-screen bg-[#0e1116]">
      <Navbar />
      <div className="mx-auto flex max-w-7xl items-center justify-center px-5 py-8">
        <form
          onSubmit={submitHandler}
          className="my-6 w-full max-w-md rounded-2xl border border-white/15 bg-[#14171d]/95 p-7 shadow-2xl backdrop-blur-xl"
        >
          <h1 className="hirehub-display mb-1 text-4xl font-extrabold uppercase tracking-tight text-white">
            Join HireHub
          </h1>
          <p className="mb-6 text-sm text-[#96a0ae]">Create an account to apply or post opportunities.</p>

          <div className="my-3 space-y-1.5">
            <Label htmlFor="signup-fullname">Full Name</Label>
            <Input
              id="signup-fullname"
              type="text"
              name="fullname"
              value={input.fullname}
              onChange={changeEventHandler}
              placeholder="Full name"
              autoComplete="name"
            />
          </div>

          <div className="my-3 space-y-1.5">
            <Label htmlFor="signup-email">Email</Label>
            <Input
              id="signup-email"
              type="email"
              name="email"
              value={input.email}
              onChange={changeEventHandler}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className="my-3 space-y-1.5">
            <Label htmlFor="signup-phone">Phone Number</Label>
            <Input
              id="signup-phone"
              type="tel"
              name="phoneNumber"
              value={input.phoneNumber}
              onChange={changeEventHandler}
              placeholder="+91 8080808080"
              autoComplete="tel"
            />
          </div>

          <div className="my-3 space-y-1.5">
            <Label htmlFor="signup-password">Password</Label>
            <Input
              id="signup-password"
              type="password"
              name="password"
              value={input.password}
              onChange={changeEventHandler}
              placeholder="At least 6 characters"
              autoComplete="new-password"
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
                <RadioGroupItem value="student" id="signup-role-student" />
                <Label htmlFor="signup-role-student" className="cursor-pointer font-normal">
                  Student
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <RadioGroupItem value="recruiter" id="signup-role-recruiter" />
                <Label htmlFor="signup-role-recruiter" className="cursor-pointer font-normal">
                  Recruiter
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="my-3 space-y-1.5">
            <Label htmlFor="signup-file">Profile photo (optional)</Label>
            <Input
              id="signup-file"
              type="file"
              accept="image/*"
              onChange={changeFileHandler}
            />
          </div>

          {loading ? (
            <Button type="button" disabled className="my-4 w-full">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
            </Button>
          ) : (
            <Button type="submit" className="my-4 w-full">
              Signup
            </Button>
          )}

          <span className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Log in
            </Link>
          </span>
        </form>
      </div>
    </div>
  );
};

export default Signup;
