import LatestJobCards from './LatestJobCards';
import { useHireHubSelector } from "@/state/HireHubContext";

// const randomJobs = [1, 2, 3, 4, 5, 6, 7, 8];

const LatestJobs = () => {

    const { allJobs } = useHireHubSelector(store => store.job);

    return (
        <section className="mx-auto my-20 max-w-7xl px-5">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-primary">Explore opportunities</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                A good next step <span className="font-serif font-medium italic text-primary">starts here.</span>
            </h1>
            <div className="my-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {
                    allJobs.length <= 0
                        ? <p className="col-span-full rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">No roles are listed yet. Check back soon.</p>
                        : allJobs?.slice(0, 6).map(
                            (job) =>
                                <LatestJobCards
                                    key={job._id}
                                    job={job} />
                        )
                }
            </div>
        </section>
    )
}

export default LatestJobs