import { useState } from "react";
import {
  Building2,
  CalendarDays,
  Download,
  LogOut,
  ShieldAlert,
  TicketCheck,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { DataTable, type Column } from "../components/ui/data-table";
import { Dialog, DialogContent } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { PageHeader } from "../components/ui/page-header";
import { Pagination } from "../components/ui/pagination";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/states";
import {
  useAdminCurrentUser,
  useAdminEvents,
  useAdminLogout,
  useAdminOrganizations,
  useAdminOverview,
  useSetAdminOrganizationStatus,
  useTakeDownAdminEvent,
} from "../hooks/use-admin";
import {
  fetchAllAdminEvents,
  fetchAllAdminOrganizations,
} from "../services/admin.service";
import type {
  AdminEvent,
  AdminOrganization,
  AdminOverview,
} from "../services/admin.service";
import { downloadCsv } from "../lib/csv";

type Section = "overview" | "organizations" | "events";
const PAGE_SIZE = 10;

const formatDate = (date: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(date));

const StatCard = ({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: typeof Building2;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-3 text-3xl font-bold tracking-tight text-navy-950">
          {value.toLocaleString()}
        </p>
        <p className="mt-1 text-xs text-slate-500">{detail}</p>
      </div>
      <span className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
        <Icon size={19} />
      </span>
    </div>
  </div>
);

const Overview = ({ data }: { data: AdminOverview }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    <StatCard
      label="Organizations"
      value={data.totalOrganizations}
      detail={`${data.activeOrganizations.toLocaleString()} active`}
      icon={Building2}
    />
    <StatCard
      label="Events"
      value={data.totalEvents}
      detail={`${data.publishedEvents.toLocaleString()} published`}
      icon={CalendarDays}
    />
    <StatCard
      label="Registrations"
      value={data.totalRegistrations}
      detail="Across the entire platform"
      icon={TicketCheck}
    />
  </div>
);

export const AdminDashboardPage = () => {
  const [section, setSection] = useState<Section>("overview");
  const [organizationSearch, setOrganizationSearch] = useState("");
  const [organizationStatus, setOrganizationStatusFilter] = useState("all");
  const [organizationPage, setOrganizationPage] = useState(1);
  const [eventSearch, setEventSearch] = useState("");
  const [eventStatus, setEventStatus] = useState("all");
  const [eventPage, setEventPage] = useState(1);
  const [organizationAction, setOrganizationAction] = useState<{
    organization: AdminOrganization;
    isActive: boolean;
  } | null>(null);
  const [eventToTakeDown, setEventToTakeDown] = useState<AdminEvent | null>(
    null,
  );
  const [takedownReason, setTakedownReason] = useState("");
  const [exporting, setExporting] = useState<"organizations" | "events" | null>(
    null,
  );
  const [exportError, setExportError] = useState<string | null>(null);

  const admin = useAdminCurrentUser();
  const overview = useAdminOverview();
  const organizations = useAdminOrganizations({
    page: organizationPage,
    pageSize: PAGE_SIZE,
    search: organizationSearch,
    status: organizationStatus,
  });
  const events = useAdminEvents({
    page: eventPage,
    pageSize: PAGE_SIZE,
    search: eventSearch,
    status: eventStatus,
  });
  const organizationStatusMutation = useSetAdminOrganizationStatus();
  const takeDownEvent = useTakeDownAdminEvent();
  const logout = useAdminLogout();

  const runExport = async (
    kind: "organizations" | "events",
    exportFile: () => Promise<void>,
  ) => {
    setExporting(kind);
    setExportError(null);
    try {
      await exportFile();
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : "Could not export the data.",
      );
    } finally {
      setExporting(null);
    }
  };

  const exportOrganizations = () =>
    runExport("organizations", async () => {
      const rows = await fetchAllAdminOrganizations({
        search: organizationSearch,
        status: organizationStatus,
      });
      downloadCsv(
        "organizations.csv",
        rows,
        [
          { header: "Organization", value: (row) => row.name },
          { header: "Slug", value: (row) => row.slug },
          { header: "Owner", value: (row) => row.owner?.name },
          {
            header: "Owner email",
            value: (row) => row.owner?.email ?? row.contactEmail,
          },
          {
            header: "Status",
            value: (row) => (row.isActive ? "Active" : "Inactive"),
          },
          { header: "Created at", value: (row) => row.createdAt },
        ],
      );
    });

  const exportEvents = () =>
    runExport("events", async () => {
      const rows = await fetchAllAdminEvents({
        search: eventSearch,
        status: eventStatus,
      });
      downloadCsv(
        "events.csv",
        rows,
        [
          { header: "Event", value: (row) => row.title },
          { header: "Slug", value: (row) => row.slug },
          {
            header: "Public URL",
            value: (row) =>
              `${window.location.origin}/event/${encodeURIComponent(row.slug)}`,
          },
          {
            header: "Organization",
            value: (row) => row.organization?.name,
          },
          {
            header: "Status",
            value: (row) => (row.moderation ? "Taken down" : row.status),
          },
          { header: "Starts at", value: (row) => row.startsAt },
          { header: "Capacity", value: (row) => row.capacity },
          { header: "Registrations", value: (row) => row.registeredCount },
          { header: "Seats remaining", value: (row) => row.remainingSeats },
        ],
      );
    });

  const organizationColumns: Column<AdminOrganization>[] = [
    {
      key: "organization",
      header: "Organization",
      render: (organization) => (
        <div>
          <p className="font-semibold text-slate-900">{organization.name}</p>
          <p className="mt-1 text-xs text-slate-500">{organization.slug}</p>
        </div>
      ),
    },
    {
      key: "owner",
      header: "Owner",
      render: (organization) => (
        <div>
          <p className="font-medium text-slate-800">
            {organization.owner?.name ?? "Owner unavailable"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {organization.owner?.email ?? organization.contactEmail}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (organization) => (
        <Badge tone={organization.isActive ? "green" : "red"}>
          {organization.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "created",
      header: "Created",
      render: (organization) => formatDate(organization.createdAt),
    },
    {
      key: "action",
      header: "Access",
      render: (organization) => (
        <Button
          size="sm"
          variant={organization.isActive ? "danger" : "secondary"}
          disabled={organizationStatusMutation.isPending}
          onClick={() =>
            setOrganizationAction({
              organization,
              isActive: !organization.isActive,
            })
          }
        >
          {organization.isActive ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  const eventColumns: Column<AdminEvent>[] = [
    {
      key: "event",
      header: "Event",
      render: (event) => (
        <div>
          <p className="font-semibold text-slate-900">{event.title}</p>
          <p className="mt-1 text-xs text-slate-500">/event/{event.slug}</p>
          {event.moderation ? (
            <p className="mt-1 text-xs text-red-700">
              Taken down: {event.moderation.reason}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "organization",
      header: "Organization",
      render: (event) => (
        <div>
          <p>{event.organization?.name ?? "Organization unavailable"}</p>
          {event.organization && !event.organization.isActive ? (
            <Badge className="mt-1" tone="amber">
              Organization inactive
            </Badge>
          ) : null}
        </div>
      ),
    },
    {
      key: "date",
      header: "Event date",
      render: (event) => formatDate(event.startsAt),
    },
    {
      key: "registrations",
      header: "Registrations",
      render: (event) =>
        `${event.registeredCount.toLocaleString()} / ${event.capacity.toLocaleString()} (${event.remainingSeats.toLocaleString()} left)`,
    },
    {
      key: "status",
      header: "Status",
      render: (event) => (
        <Badge
          tone={
            event.moderation
              ? "red"
              : event.status === "published"
                ? "green"
                : event.status === "draft"
                  ? "neutral"
                  : "amber"
          }
        >
          {event.moderation ? "Taken down" : event.status}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Moderation",
      render: (event) =>
        event.moderation ? (
          <span className="text-xs text-slate-500">Actioned</span>
        ) : (
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              setEventToTakeDown(event);
              setTakedownReason("");
            }}
          >
            Take down
          </Button>
        ),
    },
  ];

  const title =
    section === "overview"
      ? "Platform overview"
      : section === "organizations"
        ? "Organizations"
        : "Events";

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-950 text-xs font-bold text-white">
              EP
            </span>
            <div>
              <p className="text-sm font-bold text-navy-950">Event Platform</p>
              <p className="text-xs text-slate-500">Platform control center</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:block">
              {admin.data?.email}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut size={15} />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <PageHeader
          eyebrow="Administration"
          title={title}
          description="Manage organizations, monitor events and review platform-wide registration activity."
        />
        {logout.isError ? (
          <p role="alert" className="mt-4 text-sm text-red-700">
            Could not sign out: {logout.error.message}
          </p>
        ) : null}
        <nav
          aria-label="Admin sections"
          className="mt-7 flex flex-wrap gap-2 border-b border-slate-200 pb-3"
        >
          {(
            [
              ["overview", "Overview"],
              ["organizations", "Organizations"],
              ["events", "Events"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-current={section === key ? "page" : undefined}
              onClick={() => setSection(key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                section === key
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-white hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {section === "overview" ? (
          <section className="mt-6">
            {overview.isLoading ? (
              <LoadingState />
            ) : overview.isError ? (
              <ErrorState
                message={overview.error.message}
                onRetry={() => void overview.refetch()}
              />
            ) : overview.data ? (
              <Overview data={overview.data} />
            ) : null}
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
              <div className="flex gap-3">
                <ShieldAlert className="mt-0.5 shrink-0 text-blue-700" size={19} />
                <div>
                  <p className="text-sm font-semibold text-navy-950">
                    Platform controls
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Deactivating an organization blocks its members from
                    authenticated access and hides its public events. Taking
                    down an event closes registrations and records the
                    moderation reason.
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {section === "organizations" ? (
          <section className="mt-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                <Input
                  aria-label="Search organizations"
                  placeholder="Search organization, slug or contact email"
                  value={organizationSearch}
                  onChange={(event) => {
                    setOrganizationSearch(event.target.value);
                    setOrganizationPage(1);
                  }}
                />
                <Select
                  aria-label="Filter organizations by status"
                  className="sm:max-w-48"
                  value={organizationStatus}
                  onChange={(event) => {
                    setOrganizationStatusFilter(event.target.value);
                    setOrganizationPage(1);
                  }}
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </div>
              <Button
                variant="secondary"
                disabled={
                  exporting !== null ||
                  organizations.isLoading ||
                  !organizations.data?.pagination.total
                }
                onClick={() => void exportOrganizations()}
              >
                <Download size={16} />
                {exporting === "organizations" ? "Exporting..." : "Export CSV"}
              </Button>
            </div>
            {exportError ? (
              <p role="alert" className="text-sm text-red-700">
                Export failed: {exportError}
              </p>
            ) : null}
            {organizations.isLoading ? (
              <LoadingState />
            ) : organizations.isError ? (
              <ErrorState
                message={organizations.error.message}
                onRetry={() => void organizations.refetch()}
              />
            ) : organizations.data ? (
              <>
                <DataTable
                  columns={organizationColumns}
                  rows={organizations.data.items}
                  empty={
                    <EmptyState
                      title="No organizations found"
                      description="Try a different search or status filter."
                    />
                  }
                />
                <Pagination
                  page={organizations.data.pagination.page}
                  pages={organizations.data.pagination.pages}
                  onChange={setOrganizationPage}
                />
              </>
            ) : null}
            {organizationStatusMutation.isError ? (
              <p role="alert" className="text-sm text-red-700">
                {organizationStatusMutation.error.message}
              </p>
            ) : null}
          </section>
        ) : null}

        {section === "events" ? (
          <section className="mt-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                <Input
                  aria-label="Search events"
                  placeholder="Search event title, slug or category"
                  value={eventSearch}
                  onChange={(event) => {
                    setEventSearch(event.target.value);
                    setEventPage(1);
                  }}
                />
                <Select
                  aria-label="Filter events by status"
                  className="sm:max-w-48"
                  value={eventStatus}
                  onChange={(event) => {
                    setEventStatus(event.target.value);
                    setEventPage(1);
                  }}
                >
                  <option value="all">All statuses</option>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
              <Button
                variant="secondary"
                disabled={
                  exporting !== null ||
                  events.isLoading ||
                  !events.data?.pagination.total
                }
                onClick={() => void exportEvents()}
              >
                <Download size={16} />
                {exporting === "events" ? "Exporting..." : "Export CSV"}
              </Button>
            </div>
            {exportError ? (
              <p role="alert" className="text-sm text-red-700">
                Export failed: {exportError}
              </p>
            ) : null}
            {events.isLoading ? (
              <LoadingState />
            ) : events.isError ? (
              <ErrorState
                message={events.error.message}
                onRetry={() => void events.refetch()}
              />
            ) : events.data ? (
              <>
                <DataTable
                  columns={eventColumns}
                  rows={events.data.items}
                  empty={
                    <EmptyState
                      title="No events found"
                      description="Try a different search or status filter."
                    />
                  }
                />
                <Pagination
                  page={events.data.pagination.page}
                  pages={events.data.pagination.pages}
                  onChange={setEventPage}
                />
              </>
            ) : null}
            {takeDownEvent.isError ? (
              <p role="alert" className="text-sm text-red-700">
                {takeDownEvent.error.message}
              </p>
            ) : null}
          </section>
        ) : null}
      </main>

      <Dialog
        open={Boolean(organizationAction)}
        onOpenChange={(open) => {
          if (!open) setOrganizationAction(null);
        }}
      >
        <DialogContent title="Confirm organization access change">
          <p className="text-sm leading-6 text-slate-600">
            {organizationAction?.isActive
              ? `Reactivate ${organizationAction.organization.name}? Its users will be able to access their workspace again.`
              : `Deactivate ${organizationAction?.organization.name}? Its users will lose access and its public events will be hidden.`}
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setOrganizationAction(null)}
            >
              Cancel
            </Button>
            <Button
              variant={organizationAction?.isActive ? "primary" : "danger"}
              disabled={organizationStatusMutation.isPending}
              onClick={() => {
                if (!organizationAction) return;
                organizationStatusMutation.mutate(
                  {
                    organizationId: organizationAction.organization._id,
                    isActive: organizationAction.isActive,
                  },
                  { onSuccess: () => setOrganizationAction(null) },
                );
              }}
            >
              {organizationStatusMutation.isPending
                ? "Saving..."
                : organizationAction?.isActive
                  ? "Activate organization"
                  : "Deactivate organization"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(eventToTakeDown)}
        onOpenChange={(open) => {
          if (!open) setEventToTakeDown(null);
        }}
      >
        <DialogContent title="Take down event">
          <p className="text-sm leading-6 text-slate-600">
            This will unpublish “{eventToTakeDown?.title}”, close
            registrations and keep its existing registration records. Provide
            the moderation reason for the audit record.
          </p>
          <div className="mt-4">
            <Textarea
              aria-label="Moderation reason"
              placeholder="Explain why this event is being taken down (at least 10 characters)"
              value={takedownReason}
              onChange={(event) => setTakedownReason(event.target.value)}
              rows={4}
            />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setEventToTakeDown(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={
                takeDownEvent.isPending || takedownReason.trim().length < 10
              }
              onClick={() => {
                if (!eventToTakeDown) return;
                takeDownEvent.mutate(
                  {
                    eventId: eventToTakeDown._id,
                    reason: takedownReason.trim(),
                  },
                  {
                    onSuccess: () => {
                      setEventToTakeDown(null);
                      setTakedownReason("");
                    },
                  },
                );
              }}
            >
              {takeDownEvent.isPending ? "Taking down..." : "Take down event"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
