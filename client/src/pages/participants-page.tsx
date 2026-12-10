import { Download, Search } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DataTable, type Column } from "../components/ui/data-table";
import { Input } from "../components/ui/input";
import { PageHeader } from "../components/ui/page-header";
import { Pagination } from "../components/ui/pagination";
import { ErrorState, LoadingState } from "../components/ui/states";
import { Button } from "../components/ui/button";
import {
  useParticipantStats,
  useParticipants,
} from "../hooks/use-participants";
import { useEvent } from "../hooks/use-events";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";
import type { ParticipantRecord } from "../types/participant";
import { API_URL } from "../services/api-client";
import { downloadBlob } from "../lib/csv";

const columns: Column<ParticipantRecord>[] = [
  {
    key: "id",
    header: "Registration",
    render: (row) => <span className="font-medium">{row.registrationId}</span>,
  },
  {
    key: "name",
    header: "Participant",
    render: (row) => (
      <div>
        <p className="font-medium text-slate-900">{row.participant.name}</p>
        <p className="text-xs text-slate-500">{row.participant.email}</p>
      </div>
    ),
  },
  {
    key: "phone",
    header: "Phone",
    render: (row) => row.participant.phone ?? "—",
  },
  {
    key: "ticket",
    header: "Ticket",
    render: (row) =>
      typeof row.ticketCategoryId === "object"
        ? (row.ticketCategoryId?.name ?? "General")
        : "General",
  },
  {
    key: "date",
    header: "Registered",
    render: (row) => new Date(row.registeredAt).toLocaleDateString(),
  },
];
export const ParticipantsPage = () => {
  const { eventId = "" } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string>();
  const event = useEvent(eventId);
  const participants = useParticipants(eventId, page, search);
  const stats = useParticipantStats(eventId);
  const download = async () => {
    setExporting(true);
    setExportError(undefined);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      const response = await fetch(
        `${API_URL}/events/${eventId}/registrations/csv?${params.toString()}`,
        { credentials: "include" },
      );
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(body.error ?? "The participant export failed.");
      }
      downloadBlob(`participants-${eventId}.csv`, await response.blob());
    } catch (error) {
      setExportError(
        error instanceof Error
          ? error.message
          : "The participant export failed.",
      );
    } finally {
      setExporting(false);
    }
  };
  return (
    <OrganizationDashboardLayout>
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <PageHeader
          title={
            event.data ? `${event.data.title} participants` : "Participants"
          }
          description={
            event.data
              ? `Viewing confirmed registrations for ${event.data.title}.`
              : "Search and export confirmed registrations for this event."
          }
          action={
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={exporting || participants.isLoading}
                onClick={() => void download()}
              >
                <Download size={16} />
                {exporting ? "Exporting..." : "Export CSV"}
              </Button>
              <Button asChild variant="secondary">
                <Link to={`/dashboard/events/${eventId}/edit`}>
                  Back to event
                </Link>
              </Button>
            </div>
          }
        />
        {exportError ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            Export failed: {exportError}
          </p>
        ) : null}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["Registrations", stats.data?.total ?? "—"],
            ["Capacity", stats.data?.capacity ?? "—"],
            ["Remaining seats", stats.data?.remainingSeats ?? "—"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
            </div>
          ))}
        </div>
        {stats.data?.byTicket.length ? (
          <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">
              Registrations by ticket category
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {stats.data.byTicket.map((ticket) => (
                <div
                  key={ticket.ticketCategoryId ?? ticket.name}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3"
                >
                  <span className="text-sm text-slate-600">{ticket.name}</span>
                  <span className="font-semibold text-slate-950">
                    {ticket.count}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ) : null}
        <div className="mt-6 flex max-w-md items-center gap-2">
          <Search size={18} className="text-slate-400" />
          <Input
            value={search}
            placeholder="Search name, email or phone"
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
        </div>
        <div className="mt-5">
          {participants.isLoading ? (
            <LoadingState />
          ) : participants.isError ? (
            <ErrorState
              message="Participants could not be loaded."
              onRetry={() => void participants.refetch()}
            />
          ) : (
            <>
              <DataTable
                columns={columns}
                rows={participants.data?.items ?? []}
                empty={
                  <span className="text-slate-500">No participants found.</span>
                }
              />
              <div className="mt-4">
                <Pagination
                  page={participants.data?.pagination.page ?? 1}
                  pages={participants.data?.pagination.pages ?? 1}
                  onChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </OrganizationDashboardLayout>
  );
};
