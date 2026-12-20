import React, { useState } from 'react'
import Navbar from '@/components/shared/Navbar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Contact, Mail, Pen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import AppliedJobTable from '@/components/AppliedJobTable'
import UpdateProfileDialog from '@/components/UpdateProfileDialog'
import { useHireHubSelector } from "@/state/HireHubContext";
import useGetAppliedJobs from '@/hooks/useGetAppliedJobs'

const isResume = true;

const Profile = () => {
    useGetAppliedJobs();
    const [open, setOpen] = useState(false);
    const { user } = useHireHubSelector(store => store.auth);

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            {/* Profile Card */}
            <div className='mx-auto my-6 max-w-4xl rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8'>
                
                <div className='flex justify-between'>
                    
                    {/* Left Section */}
                    <div className='flex items-center gap-4'>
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
                            <h1 className='text-xl font-semibold'>
                                {user?.fullname}
                            </h1>
                            <p className='text-muted-foreground'>
                                {user?.profile?.bio || "No bio added"}
                            </p>
                        </div>
                    </div>

                    {/* Edit Button */}
                    <Button
                        onClick={() => setOpen(true)}
                        variant="outline"
                        className="border-border text-foreground"
                    >
                        <Pen />
                    </Button>
                </div>

                {/* Contact Info */}
                <div className='my-5'>
                    <div className='my-2 flex items-center gap-3 text-muted-foreground'>
                        <Mail />
                        <span>{user?.email}</span>
                    </div>

                    <div className='my-2 flex items-center gap-3 text-muted-foreground'>
                        <Contact />
                        <span>{user?.phoneNumber}</span>
                    </div>
                </div>

                {/* Skills */}
                <div className='my-5'>
                    <h1 className='font-semibold'>Skills</h1>

                    <div className='flex flex-wrap items-center gap-2 mt-2'>
                        {
                            user?.profile?.skills?.length !== 0
                                ? user?.profile?.skills.map((item, index) => (
                                    <Badge
                                        key={index}
                                        className="bg-secondary text-secondary-foreground"
                                    >
                                        {item}
                                    </Badge>
                                ))
                                : <span className='text-muted-foreground'>NA</span>
                        }
                    </div>
                </div>

                {/* Resume */}
                <div className='grid w-full max-w-sm items-center gap-1.5'>
                    <Label className="text-md font-bold">
                        Resume
                    </Label>

                    {
                        isResume
                            ? <a
                                target="_blank"
                                href={user?.profile?.resume}
                                className="break-all text-primary hover:underline"
                            >
                                {user?.profile?.resumeOriginalName}
                            </a>
                            : <span className='text-muted-foreground'>NA</span>
                    }
                </div>
            </div>

            {/* Applied Jobs Section */}
            <div className='mx-auto max-w-4xl rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm'>
                <h1 className='mb-4 text-lg font-bold'>
                    Applied Jobs
                </h1>

                <AppliedJobTable />
            </div>

            {/* Dialog */}
            <UpdateProfileDialog open={open} setOpen={setOpen} />
        </div>
    )
}

export default Profile