import {
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Clock3,
  Download,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { DataTable, type Column } from "../components/ui/data-table";
import { ErrorState, LoadingState } from "../components/ui/states";
import { PageHeader } from "../components/ui/page-header";
import { useDashboardSummary } from "../hooks/use-events";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";
import { downloadCsv } from "../lib/csv";
import type { DashboardSummary } from "../types/event";

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
const registrationColumns: Column<
  DashboardSummary["recentRegistrations"][number]
>[] = [
  {
    key: "participant",
    header: "Participant",
    render: (row) => (
      <div>
        <p className="font-semibold text-slate-900">{row.participant.name}</p>
        <p className="text-xs text-slate-500">{row.participant.email}</p>
      </div>
    ),
  },
  {
    key: "event",
    header: "Event",
    render: (row) => (
      <span>
        {typeof row.eventId === "string" ? "Event" : row.eventId.title}
      </span>
    ),
  },
  {
    key: "date",
    header: "Registered",
    render: (row) => <span>{dateLabel(row.registeredAt)}</span>,
  },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge tone={row.status === "confirmed" ? "green" : "neutral"}>
        {row.status}
      </Badge>
    ),
  },
];

export const DashboardPage = () => {
  const query = useDashboardSummary();
  return (
    <OrganizationDashboardLayout>
      <PageHeader
        eyebrow="Overview"
        title="Your event workspace"
        description="A clear view of your organization’s event activity."
        action={
          <Button asChild>
            <Link to="/dashboard/events/new">
              <CalendarPlus size={17} />
              Quick create event
            </Link>
          </Button>
        }
      />
      {query.isPending ? (
        <LoadingState />
      ) : query.isError ? (
        <div className="mt-8">
          <ErrorState
            message={query.error.message}
            onRetry={() => void query.refetch()}
          />
        </div>
      ) : query.data ? (
        <DashboardContent summary={query.data} />
      ) : (
        <div className="mt-8">
          <ErrorState message="Dashboard data is unavailable." />
        </div>
      )}
    </OrganizationDashboardLayout>
  );
};

const DashboardContent = ({ summary }: { summary: DashboardSummary }) => {
  const exportRecentRegistrations = () =>
    downloadCsv(
      "recent-registrations.csv",
      summary.recentRegistrations,
      [
        { header: "Registration ID", value: (row) => row.registrationId },
        { header: "Participant", value: (row) => row.participant.name },
        { header: "Email", value: (row) => row.participant.email },
        {
          header: "Event",
          value: (row) =>
            typeof row.eventId === "string" ? "Event" : row.eventId.title,
        },
        { header: "Status", value: (row) => row.status },
        { header: "Registered at", value: (row) => row.registeredAt },
      ],
    );

  return (
    <>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <Metric
        label="Total events"
        value={summary.totals.totalEvents}
        icon={<CalendarDays size={18} />}
      />
      <Metric
        label="Active events"
        value={summary.totals.activeEvents}
        icon={<ArrowUpRight size={18} />}
      />
      <Metric
        label="Registrations"
        value={summary.totals.totalRegistrations}
        icon={<Users size={18} />}
      />
      <Metric
        label="Upcoming"
        value={summary.totals.upcomingEvents}
        icon={<Clock3 size={18} />}
      />
      <Metric
        label="Past events"
        value={summary.totals.pastEvents}
        icon={<CalendarDays size={18} />}
      />
    </div>
    <div className="mt-8 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy-950">Upcoming events</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your next events at a glance.
            </p>
          </div>
          <Link
            to="/dashboard/events"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View all
          </Link>
        </div>
        <div className="space-y-3">
          {summary.upcomingEvents.length ? (
            summary.upcomingEvents.map((event) => (
              <Link
                key={event._id}
                to={`/dashboard/events/${event._id}/edit`}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-200 hover:bg-blue-50/20"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {event.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {dateLabel(event.startsAt)} ·{" "}
                    {event.locationType === "online"
                      ? "Online"
                      : (event.venue?.name ?? "Venue to be confirmed")}
                  </p>
                </div>
                <Badge tone="blue">
                  {event.registeredCount}/{event.capacity}
                </Badge>
              </Link>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
              No upcoming published events.
            </div>
          )}
        </div>
      </section>
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-950">
              Recent registrations
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest participant activity across your events.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={!summary.recentRegistrations.length}
            onClick={exportRecentRegistrations}
          >
            <Download size={15} />
            Export recent CSV
          </Button>
        </div>
        <DataTable
          columns={registrationColumns}
          rows={summary.recentRegistrations}
          empty={
            <span className="text-sm text-slate-500">
              No registrations yet.
            </span>
          }
        />
      </section>
    </div>
    </>
  );
};
const Metric = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <span className="rounded-lg bg-blue-50 p-2 text-blue-600">{icon}</span>
    </div>
    <p className="mt-4 text-3xl font-bold tracking-tight text-navy-950">
      {value.toLocaleString()}
    </p>
  </div>
);
