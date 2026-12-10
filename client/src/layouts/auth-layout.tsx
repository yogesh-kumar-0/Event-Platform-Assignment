import { CalendarDays, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="grid min-h-screen bg-white lg:grid-cols-[0.9fr_1.1fr]">
    <aside className="hidden bg-navy-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
      <div>
        <Link to="/" className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <CalendarDays size={17} />
          </span>
          Event Platform
        </Link>
        <div className="mt-28 max-w-md">
          <p className="text-sm font-semibold text-blue-300">
            A calmer way to run events
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">
            Bring every event detail into one clear workspace.
          </h1>
          <p className="mt-5 text-sm leading-7 text-slate-300">
            Create memorable experiences, collect registrations and understand
            your audience without stitching together five different tools.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <ShieldCheck size={16} /> Your data is protected with secure
        authentication
      </div>
    </aside>
    <main className="flex items-center justify-center p-5 sm:p-10">
      <div className="w-full max-w-md">{children}</div>
    </main>
  </div>
);
