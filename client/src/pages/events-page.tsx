import { useState } from "react";
import {
  CalendarPlus,
  Copy,
  Download,
  ExternalLink,
  Pencil,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { DataTable, type Column } from "../components/ui/data-table";
import { ErrorState, LoadingState } from "../components/ui/states";
import { PageHeader } from "../components/ui/page-header";
import { Pagination } from "../components/ui/pagination";
import { useEvents } from "../hooks/use-events";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";
import { downloadCsv } from "../lib/csv";
import { fetchAllEvents } from "../services/event.service";
import type { EventRecord } from "../types/event";

const PublicPageActions = ({ slug }: { slug: string }) => {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string>();
  const url = `${window.location.origin}/event/${slug}`;
  const copyLink = async () => {
    try {
      if (!navigator.clipboard)
        throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(url);
      setCopyError(undefined);
      setCopied(true);
    } catch (error) {
      setCopied(false);
      setCopyError(
        error instanceof Error ? error.message : "The link could not be copied.",
      );
    }
  };
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          View <ExternalLink size={14} />
        </a>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => void copyLink()}
        >
          <Copy size={14} />
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
      {copyError ? (
        <p role="alert" className="text-xs text-red-600">
          {copyError}
        </p>
      ) : null}
    </div>
  );
};

const columns: Column<EventRecord>[] = [
  {
    key: "event",
    header: "Event",
    render: (row) => {
      const start = new Date(row.startsAt);
      const end = new Date(row.endsAt);
      const dateFormat = new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
      });
      return (
        <div>
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="mt-1 text-xs text-slate-500">
            {row.category} · {dateFormat.format(start)}
            {start.toDateString() !== end.toDateString()
              ? ` – ${dateFormat.format(end)}`
              : ""}
          </p>
        </div>
      );
    },
  },
  {
    key: "location",
    header: "Location",
    render: (row) => (
      <span>
        {row.locationType === "online" ? "Online" : (row.venue?.name ?? "—")}
      </span>
    ),
  },
  {
    key: "registrations",
    header: "Registrations",
    render: (row) => (
      <span>
        {row.registeredCount} / {row.capacity}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge
        tone={
          row.status === "published"
            ? "green"
            : row.status === "draft"
              ? "amber"
              : "neutral"
        }
      >
        {row.status}
      </Badge>
    ),
  },
  {
    key: "publicLink",
    header: "Public page",
    render: (row) =>
      row.status === "published" ? (
        <PublicPageActions slug={row.slug} />
      ) : (
        <span className="text-xs text-slate-400">Publish to share</span>
      ),
  },
  {
    key: "edit",
    header: "",
    render: (row) => (
      <Button asChild size="sm" variant="ghost">
        <Link to={`/dashboard/events/${row._id}/edit`}>
          <Pencil size={15} />
          Edit
        </Link>
      </Button>
    ),
  },
];

export const EventsPage = () => {
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string>();
  const query = useEvents(page);
  const exportEvents = async () => {
    setExporting(true);
    setExportError(undefined);
    try {
      const rows = await fetchAllEvents();
      downloadCsv(
        "organization-events.csv",
        rows,
        [
          { header: "Event", value: (row) => row.title },
          { header: "Slug", value: (row) => row.slug },
          {
            header: "Public URL",
            value: (row) =>
              row.status === "published"
                ? `${window.location.origin}/event/${encodeURIComponent(row.slug)}`
                : "",
          },
          { header: "Category", value: (row) => row.category },
          { header: "Status", value: (row) => row.status },
          { header: "Starts at", value: (row) => row.startsAt },
          { header: "Ends at", value: (row) => row.endsAt },
          { header: "Timezone", value: (row) => row.timezone },
          {
            header: "Location",
            value: (row) =>
              row.locationType === "online"
                ? "Online"
                : row.venue?.name ?? row.venue?.address,
          },
          { header: "Registered", value: (row) => row.registeredCount },
          { header: "Capacity", value: (row) => row.capacity },
          { header: "Seats remaining", value: (row) => row.remainingSeats },
          { header: "Organizer", value: (row) => row.organizer },
          { header: "Contact email", value: (row) => row.contactEmail },
        ],
      );
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : "Could not export events.",
      );
    } finally {
      setExporting(false);
    }
  };
  return (
    <OrganizationDashboardLayout>
      <PageHeader
        eyebrow="Events"
        title="Events"
        description="Create, edit and keep track of every event owned by your organization."
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="secondary"
              disabled={exporting || query.isPending || !query.data?.pagination.total}
              onClick={() => void exportEvents()}
            >
              <Download size={16} />
              {exporting ? "Exporting..." : "Export CSV"}
            </Button>
            <Button asChild>
              <Link to="/dashboard/events/new">
                <CalendarPlus size={17} />
                Create event
              </Link>
            </Button>
          </div>
        }
      />
      {exportError ? (
        <p role="alert" className="mt-4 text-sm text-red-700">
          Export failed: {exportError}
        </p>
      ) : null}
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
        <div className="mt-8">
          <DataTable
            columns={columns}
            rows={query.data.items}
            empty={
              <span className="text-sm text-slate-500">
                No events created yet.
              </span>
            }
          />
          <div className="mt-4">
            <Pagination
              page={page}
              pages={query.data.pagination.pages}
              onChange={setPage}
            />
          </div>
        </div>
      ) : (
        <div className="mt-8">
          <ErrorState message="Event data is unavailable." />
        </div>
      )}
    </OrganizationDashboardLayout>
  );
};
