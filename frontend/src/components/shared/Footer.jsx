import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0b0d11]">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-[#d8ff5c] text-[#0e1116]">
            <span className="hirehub-display text-xl font-black italic leading-none">H</span>
          </span>
          <div>
            <p className="font-semibold tracking-tight text-white">HireHub</p>
            <p className="text-xs text-[#8f98a6]">Let&apos;s find your next job.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-[#96a0ae]">
          <Link to="/jobs" className="hover:text-[#d8ff5c]">Jobs</Link>
          <Link to="/browse" className="hover:text-[#d8ff5c]">Browse</Link>
          <Link to="/login" className="hover:text-[#d8ff5c]">Log in</Link>
          <Link to="/signup" className="hover:text-[#d8ff5c]">Sign up</Link>
        </div>

        <p className="text-xs text-[#6f7785]">
          © {new Date().getFullYear()} HireHub. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
