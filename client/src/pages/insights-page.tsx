import { BarChart3, CalendarDays, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/states";
import { PageHeader } from "../components/ui/page-header";
import { useDashboardSummary } from "../hooks/use-events";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";
import type { DashboardSummary } from "../types/event";

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00.000Z`));

export const InsightsPage = () => {
  const query = useDashboardSummary();

  return (
    <OrganizationDashboardLayout>
      <PageHeader
        eyebrow="Analytics"
        title="Event insights"
        description="Track confirmed registrations and capacity across your organization."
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
        <InsightsContent summary={query.data} />
      ) : (
        <div className="mt-8">
          <ErrorState message="Insights data is unavailable." />
        </div>
      )}
    </OrganizationDashboardLayout>
  );
};

const InsightsContent = ({ summary }: { summary: DashboardSummary }) => {
  const upcoming = summary.upcomingEvents;
  const totalCapacity = upcoming.reduce((total, event) => total + event.capacity, 0);
  const totalReserved = upcoming.reduce(
    (total, event) => total + event.registeredCount,
    0,
  );
  const capacityRate =
    totalCapacity > 0
      ? Math.min(100, Math.round((totalReserved / totalCapacity) * 100))
      : 0;
  const maxRegistrations = Math.max(
    1,
    ...summary.registrationTrend.map((month) => month.registrations),
  );

  return (
    <div className="mt-8 space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InsightMetric
          label="Confirmed registrations"
          value={summary.totals.totalRegistrations}
          detail="Across all events"
          icon={<Users size={18} />}
        />
        <InsightMetric
          label="Active events"
          value={summary.totals.activeEvents}
          detail="Published and in progress"
          icon={<CalendarDays size={18} />}
        />
        <InsightMetric
          label="Upcoming events"
          value={summary.totals.upcomingEvents}
          detail="Published and scheduled"
          icon={<CalendarDays size={18} />}
        />
        <InsightMetric
          label="Upcoming capacity"
          value={`${capacityRate}%`}
          detail={`Next ${upcoming.length} published events`}
          icon={<BarChart3 size={18} />}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="font-bold text-navy-950">
              Registration activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Confirmed registrations by month for the last six months (UTC).
            </p>
          </div>
          <div
            role="img"
            aria-label={`Monthly confirmed registrations: ${summary.registrationTrend
              .map(
                (month) =>
                  `${monthLabel(month.month)} ${month.registrations}`,
              )
              .join(", ")}`}
            className="grid h-52 grid-cols-6 items-end gap-3 border-b border-slate-200 px-1"
          >
            {summary.registrationTrend.map((month) => {
              const height = Math.max(
                3,
                Math.round((month.registrations / maxRegistrations) * 100),
              );
              return (
                <div
                  key={month.month}
                  className="flex h-full flex-col items-center justify-end gap-2"
                  title={`${monthLabel(month.month)}: ${month.registrations} confirmed registrations`}
                >
                  <span className="text-xs font-medium text-slate-600">
                    {month.registrations}
                  </span>
                  <div
                    className="w-full max-w-12 rounded-t-md bg-blue-600"
                    style={{ height: `${height}%` }}
                    aria-hidden="true"
                  />
                  <span className="pb-2 text-xs text-slate-500">
                    {monthLabel(month.month)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-bold text-navy-950">
                Upcoming event capacity
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Registrations compared with capacity for the next five events.
              </p>
            </div>
            <Badge tone="blue">{totalReserved.toLocaleString()} registered</Badge>
          </div>
          {upcoming.length ? (
            <div className="space-y-5">
              {upcoming.map((event) => {
                const fill = Math.min(
                  100,
                  Math.round((event.registeredCount / event.capacity) * 100),
                );
                return (
                  <div key={event._id}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <Link
                        to={`/dashboard/events/${event._id}/edit`}
                        className="truncate font-medium text-slate-800 hover:text-blue-700"
                      >
                        {event.title}
                      </Link>
                      <span className="shrink-0 text-slate-500">
                        {event.registeredCount.toLocaleString()} /{" "}
                        {event.capacity.toLocaleString()}
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`${event.title} capacity`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={fill}
                    >
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${fill}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No upcoming published events"
              description="Publish an upcoming event to see registration capacity insights here."
              action={
                <Link
                  to="/dashboard/events"
                  className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  View events
                </Link>
              }
            />
          )}
        </div>
      </section>
    </div>
  );
};

const InsightMetric = ({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: number | string;
  detail: string;
  icon: React.ReactNode;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <span className="rounded-lg bg-blue-50 p-2 text-blue-600">{icon}</span>
    </div>
    <p className="mt-4 text-3xl font-bold tracking-tight text-navy-950">
      {typeof value === "number" ? value.toLocaleString() : value}
    </p>
    <p className="mt-1 text-xs text-slate-500">{detail}</p>
  </div>
);
