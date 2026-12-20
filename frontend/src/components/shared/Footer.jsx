import { BriefcaseBusiness } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-card/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <BriefcaseBusiness className="size-4" />
          </span>
          <div>
            <p className="font-semibold tracking-tight">HireHub</p>
            <p className="text-sm text-muted-foreground">Make room for what comes next.</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} HireHub. Built for your next chapter.
        </p>
      </div>
    </footer>
  );
}
