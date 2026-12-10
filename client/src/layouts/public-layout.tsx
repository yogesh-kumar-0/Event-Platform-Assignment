import { ArrowUpRight, CalendarDays, Mail, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";

export const PublicLayout = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-navy-950"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <CalendarDays size={17} />
            </span>
            Event Platform
          </Link>
          <button
            className="rounded-md p-2 text-slate-600 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav
            className={`${open ? "absolute left-0 right-0 top-16 z-20 block border-b border-slate-200 bg-white p-5" : "hidden"} md:flex md:items-center md:gap-6`}
          >
            <a
              className="block py-2 text-sm text-slate-600 hover:text-navy-950"
              href="/#features"
            >
              How it works
            </a>
            <Link
              className="block py-2 text-sm text-slate-600 hover:text-navy-950"
              to="/login"
              onClick={() => setOpen(false)}
            >
              Sign in
            </Link>
            <Link
              className="block py-2 text-sm text-slate-600 hover:text-navy-950"
              to="/admin/login"
              onClick={() => setOpen(false)}
            >
              Admin sign in
            </Link>
            <Button asChild size="sm" onClick={() => setOpen(false)}>
              <Link to="/signup">Create account</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.2fr] lg:px-8">
          <div>
            <Link
              to="/"
              className="flex items-center gap-2 font-bold text-navy-950"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <CalendarDays size={17} />
              </span>
              Event Platform
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">
              A clear, dependable workspace for creating events and welcoming
              people into them.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Product</p>
            <div className="mt-4 space-y-3 text-sm text-slate-500">
              <a className="block hover:text-slate-900" href="/#features">
                Features
              </a>
              <a className="block hover:text-slate-900" href="/#workflow">
                How it works
              </a>
              <Link className="block hover:text-slate-900" to="/signup">
                Create an account
              </Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Workspace</p>
            <div className="mt-4 space-y-3 text-sm text-slate-500">
              <Link className="block hover:text-slate-900" to="/login">
                Sign in
              </Link>
              <Link className="block hover:text-slate-900" to="/admin/login">
                Admin sign in
              </Link>
              <Link className="block hover:text-slate-900" to="/dashboard">
                Dashboard
              </Link>
              <a
                className="flex items-center gap-1 hover:text-slate-900"
                href="mailto:support@example.com"
              >
                Contact support <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Stay in touch
            </p>
            <p className="mt-4 text-sm leading-6 text-slate-500">
              Questions about your event workspace? Our team is happy to help.
            </p>
            <a
              href="mailto:support@example.com"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              <Mail size={16} /> support@example.com
            </a>
          </div>
        </div>
        <div className="border-t border-slate-100">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <span>
              © 2026 Event Platform. Built for thoughtful event teams.
            </span>
            <span>
              Secure authentication · Free registration · No payment handling
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
