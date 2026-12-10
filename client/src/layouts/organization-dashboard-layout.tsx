import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { Avatar } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "../components/ui/dropdown";
import { cn } from "../lib/utils";
import { useLogout } from "../hooks/use-auth";

const navItems = [
  { label: "Overview", icon: LayoutDashboard, to: "/dashboard" },
  { label: "Events", icon: CalendarDays, to: "/dashboard/events" },
  { label: "Participants", icon: Users, to: "/dashboard/participants" },
  { label: "Insights", icon: BarChart3, to: "/dashboard/insights" },
];

const Sidebar = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <aside
    className={cn(
      "fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white px-4 py-5 transition-transform lg:pointer-events-auto lg:static lg:translate-x-0",
      open
        ? "pointer-events-auto translate-x-0"
        : "pointer-events-none -translate-x-full",
    )}
  >
    <div className="flex items-center justify-between px-2">
      <Link
        to="/dashboard"
        className="flex items-center gap-2 font-bold text-navy-950"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
          <CalendarDays size={17} />
        </span>
        Event Platform
      </Link>
      <button
        className="text-slate-400 lg:hidden"
        onClick={onClose}
        aria-label="Close sidebar"
      >
        <X size={18} />
      </button>
    </div>
    <div className="mt-10 space-y-1">
      {navItems.map(({ label, icon: Icon, to }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/dashboard"}
          onClick={onClose}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
              isActive
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
            )
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </div>
    <div className="absolute bottom-5 left-4 right-4">
      <NavLink
        to="/dashboard/settings"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        <Settings size={18} />
        Settings
      </NavLink>
    </div>
  </aside>
);

export const OrganizationDashboardLayout = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const logout = useLogout();
  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
          <button
            className="rounded-lg p-2 text-slate-600 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <div className="hidden text-sm text-slate-500 lg:block">
            Tuesday, December 9, 2026
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Dropdown>
              <DropdownTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-50">
                  <Avatar name="Acme Events" size="sm" />
                  <span className="hidden text-sm font-semibold text-slate-700 sm:block">
                    Acme Events
                  </span>
                  <ChevronDown size={15} className="text-slate-400" />
                </button>
              </DropdownTrigger>
              <DropdownContent>
                <DropdownItem asChild>
                  <Link to="/dashboard/settings">Account settings</Link>
                </DropdownItem>
                <DropdownItem asChild>
                  <Link to="/dashboard/help">Help center</Link>
                </DropdownItem>
                <DropdownItem destructive onSelect={() => logout.mutate()}>
                  Sign out
                </DropdownItem>
              </DropdownContent>
            </Dropdown>
          </div>
        </header>
        {logout.isError ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 border-b border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700 lg:px-8"
          >
            <span>Could not sign out: {logout.error.message}</span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => logout.mutate()}
            >
              Try again
            </Button>
          </div>
        ) : null}
        <main className="mx-auto max-w-7xl p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
