import { useEffect, useState } from "react";
import Navbar from "@/components/shared/Navbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Contact, Mail, Pen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import AppliedJobTable from "@/components/AppliedJobTable";
import UpdateProfileDialog from "@/components/UpdateProfileDialog";
import { useHireHubSelector } from "@/state/HireHubContext";
import { useRouter } from "@/lib/navigation";
import useGetAppliedJobs from "@/hooks/useGetAppliedJobs";

const Profile = () => {
  useGetAppliedJobs();
  const [open, setOpen] = useState(false);
  const { user, initialized } = useHireHubSelector((store) => store.auth);
  const router = useRouter();

  useEffect(() => {
    if (initialized && !user) {
      router.push("/login");
    }
  }, [initialized, user, router]);

  const hasResume = Boolean(user?.profile?.resume);
  const skills = Array.isArray(user?.profile?.skills) ? user.profile.skills.filter(Boolean) : [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="px-5 pb-12">
        {/* Profile Card */}
        <div className="mx-auto my-6 max-w-4xl rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
          <div className="flex justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-24 w-24">
                <AvatarImage
                  src={user?.profile?.profilePhoto || undefined}
                  alt={user?.fullname || "User profile"}
                />
                <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
                  {user?.fullname?.slice(0, 1)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <div>
                <h1 className="text-xl font-semibold">
                  {user?.fullname || "Loading..."}
                </h1>
                <p className="text-muted-foreground">
                  {user?.profile?.bio || "No bio added"}
                </p>
              </div>
            </div>

            <Button
              onClick={() => setOpen(true)}
              variant="outline"
              className="border-border text-foreground"
              aria-label="Edit profile"
            >
              <Pen className="size-4" />
            </Button>
          </div>

          {/* Contact Info */}
          <div className="my-5 space-y-2">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail className="size-4" />
              <span>{user?.email || "NA"}</span>
            </div>

            <div className="flex items-center gap-3 text-muted-foreground">
              <Contact className="size-4" />
              <span>{user?.phoneNumber || "NA"}</span>
            </div>
          </div>

          {/* Skills */}
          <div className="my-5">
            <h2 className="font-semibold">Skills</h2>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {skills.length > 0 ? (
                skills.map((item, index) => (
                  <Badge
                    key={`${item}-${index}`}
                    className="bg-secondary text-secondary-foreground"
                  >
                    {item}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">NA</span>
              )}
            </div>
          </div>

          {/* Resume */}
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label className="text-md font-bold">Resume</Label>

            {hasResume ? (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={user.profile.resume}
                className="break-all text-primary hover:underline"
              >
                {user?.profile?.resumeOriginalName || "View Resume"}
              </a>
            ) : (
              <span className="text-sm text-muted-foreground">NA</span>
            )}
          </div>
        </div>

        {/* Applied Jobs Section */}
        <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm">
          <h2 className="mb-4 text-lg font-bold">Applied Jobs</h2>
          <AppliedJobTable />
        </div>
      </div>

      <UpdateProfileDialog open={open} setOpen={setOpen} />
    </div>
  );
};

export default Profile;
