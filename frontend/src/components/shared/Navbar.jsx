import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Button } from '../ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { BriefcaseBusiness, LogOut, User2 } from 'lucide-react'
import { useRouter } from "@/lib/navigation";
import { Link } from "react-router-dom";
import { useHireHubDispatch, useHireHubSelector } from "@/state/HireHubContext";
import axios from 'axios'

import { setUser } from '@/state/actions'
import { toast } from 'sonner'
import { ModeToggle } from '../dark-mode'

const Navbar = () => {
    const { user } = useHireHubSelector(store => store.auth);
    const dispatch = useHireHubDispatch();
    const router = useRouter();

    const logoutHandler = async () => {
        try {
            const res = await axios.get("/api/user/logout", { withCredentials: true });
            if (res.data.success) {
                dispatch(setUser(null));
                router.push("/");
                toast.success(res.data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response.data.message);
        }
    }
    return (
        <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-xl">
            <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-5">
                <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="HireHub home">
                    <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
                        <BriefcaseBusiness className="size-5" />
                    </span>
                    <span className="leading-tight">
                        <span className="block text-xl font-bold tracking-tight">
                            Hire<span className="text-primary">Hub</span>
                        </span>
                        <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:block">
                            Find your next chapter
                        </span>
                    </span>
                </Link>

                <div className="flex items-center gap-3 md:gap-8">
                    <ul className="flex items-center gap-3 text-sm font-medium sm:gap-5 [&_a:hover]:text-primary">
                        {
                            user && user.role === 'recruiter' ? (
                                <>
                                    <li><Link to="/admin/companies">Companies</Link></li>
                                    <li><Link to="/admin/jobs">Jobs</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><Link to="/">Home</Link></li>
                                    <li><Link to="/jobs">Jobs</Link></li>
                                    <li><Link to="/browse">Browse</Link></li>
                                </>
                            )
                        }


                    </ul>

                    <ModeToggle />

                    {
                        !user ? (
                            <div className="flex items-center gap-2">
                                <Link to="/login">
                                    <Button variant="outline">Login</Button>
                                </Link>
                                <Link to="/signup">
                                    <Button>Join HireHub</Button>
                                </Link>
                            </div>
                        ) : (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Avatar className="mr-1 cursor-pointer ring-2 ring-primary/15">
                                        <AvatarImage
                                                src={user?.profile?.profilePhoto || undefined}
                                                alt={user?.fullname || "User profile"}
                                        />
                                        <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                                            {user?.fullname?.slice(0, 1)?.toUpperCase() || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                </PopoverTrigger>
                                <PopoverContent align="end" className=" w-80 mr-5 ">
                                    <div className=''>
                                        <div className='flex gap-2 space-y-2'>
                                            <Avatar className="cursor-pointer ring-2 ring-primary/15">
                                                <AvatarImage
                                                src={user?.profile?.profilePhoto || undefined}
                                                alt={user?.fullname || "User profile"}
                                                />
                                                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                                                    {user?.fullname?.slice(0, 1)?.toUpperCase() || "U"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <h4 className='font-medium'>{user?.fullname}</h4>
                                                <p className='text-sm text-muted-foreground'>
                                                    {user?.profile?.bio}
                                                </p>
                                            </div>
                                        </div>
                                        <div className='my-2 flex flex-col text-muted-foreground'>
                                            {
                                                user && user.role === 'student' && (
                                                    <div className='flex w-fit items-center gap-2 cursor-pointer'>
                                                        <User2 />
                                                        <Button variant="link">
                                                            <Link to="/profile">View Profile</Link>
                                                        </Button>
                                                    </div>
                                                )
                                            }

                                            <div className='flex w-fit items-center gap-2 cursor-pointer'>
                                                <LogOut />
                                                <Button
                                                    onClick={logoutHandler} variant="link">Logout
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        )
                    }

                </div>
            </div>
        </header>
    )
}

export default Navbar