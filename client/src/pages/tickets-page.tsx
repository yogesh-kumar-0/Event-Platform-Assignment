import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { FormField } from "../components/ui/form-field";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { ErrorState, LoadingState } from "../components/ui/states";
import { PageHeader } from "../components/ui/page-header";
import { useEvent } from "../hooks/use-events";
import {
  useCreateTicket,
  useDeleteTicket,
  useTicketCategories,
} from "../hooks/use-ticket-categories";
import { OrganizationDashboardLayout } from "../layouts/organization-dashboard-layout";
import type { TicketCategoryPayload } from "../services/ticket-category.service";

const initial: Omit<TicketCategoryPayload, "capacity"> = {
  name: "",
  description: "",
  status: "active",
};
const localDateTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};
export const TicketsPage = () => {
  const { eventId } = useParams();
  const event = useEvent(eventId);
  const tickets = useTicketCategories(eventId);
  const create = useCreateTicket(eventId ?? "");
  const remove = useDeleteTicket(eventId ?? "");
  const [form, setForm] = useState(initial);
  const [capacityOverride, setCapacityOverride] = useState("");
  const [capacityError, setCapacityError] = useState<string>();
  const remainingAllocation = event.data
    ? Math.max(
        0,
        event.data.capacity -
          (tickets.data
            ?.filter((ticket) => ticket.status === "active")
            .reduce((total, ticket) => total + ticket.capacity, 0) ?? 0),
      )
    : 0;
  const remainingSeats = event.data
    ? Math.max(0, event.data.capacity - event.data.registeredCount)
    : 0;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const capacity = Number(capacityOverride);
    if (!Number.isInteger(capacity) || capacity < 1) {
      setCapacityError("Enter a whole number greater than zero.");
      return;
    }
    if (capacity > remainingAllocation) {
      setCapacityError(
        `Only ${remainingAllocation} unallocated seats remain for categories.`,
      );
      return;
    }
    setCapacityError(undefined);
    await create.mutateAsync({ ...form, capacity });
    setForm(initial);
    setCapacityOverride("");
  };
  if (event.isPending || tickets.isPending)
    return (
      <OrganizationDashboardLayout>
        <LoadingState />
      </OrganizationDashboardLayout>
    );
  if (event.isError || tickets.isError || !event.data)
    return (
      <OrganizationDashboardLayout>
        <ErrorState
          message={
            event.error?.message ??
            tickets.error?.message ??
            "Unable to load tickets"
          }
          onRetry={() => {
            void event.refetch();
            void tickets.refetch();
          }}
        />
      </OrganizationDashboardLayout>
    );
  return (
    <OrganizationDashboardLayout>
      <PageHeader
        eyebrow="Tickets"
        title={`${event.data.title} tickets`}
        description="Create free ticket categories and keep allocation within the event capacity."
        action={
          <Button asChild variant="secondary">
            <Link to={`/dashboard/events/${eventId}/edit`}>Back to event</Link>
          </Button>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Maximum registrations
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-950">
            {event.data.capacity}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Total registrations
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-950">
            {event.data.registeredCount}
          </p>
        </div>
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-xs uppercase tracking-wide text-blue-700">
            Remaining seats
          </p>
          <p className="mt-2 text-2xl font-bold text-blue-950">          {remainingSeats}</p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-3">
          {tickets.data?.map((ticket) => (
            <article
              key={ticket._id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-slate-950">
                      {ticket.name}
                    </h2>
                    <Badge
                      tone={ticket.status === "active" ? "green" : "neutral"}
                    >
                      {ticket.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {ticket.description || "Free registration ticket"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void remove.mutateAsync(ticket._id)}
                  disabled={ticket.allocatedCount > 0}
                >
                  Delete
                </Button>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-slate-500">Quantity</p>
                  <p className="mt-1 font-semibold">{ticket.capacity}</p>
                </div>
                <div>
                  <p className="text-slate-500">Allocated</p>
                  <p className="mt-1 font-semibold">{ticket.allocatedCount}</p>
                </div>
                <div>
                  <p className="text-slate-500">Remaining</p>
                  <p className="mt-1 font-semibold text-blue-700">
                    {ticket.remainingSeats}
                  </p>
                </div>
              </div>
            </article>
          ))}
          {tickets.data?.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
              No ticket categories yet.
            </div>
          ) : null}
        </section>
        <form
          onSubmit={(e) => void submit(e)}
          className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold text-slate-950">Add ticket category</h2>
          <FormField label="Name" required>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="General ticket"
              required
            />
          </FormField>
          <FormField label="Description">
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Free admission"
            />
          </FormField>
          <FormField label="Quantity" required>
            <Input
              type="number"
              min="1"
              max={remainingAllocation}
              value={capacityOverride}
              onChange={(e) => {
                setCapacityError(undefined);
                setCapacityOverride(e.target.value);
              }}
              placeholder="Enter quantity"
              required
            />
            <p className="mt-1 text-xs text-slate-500">
              Choose a quantity yourself, up to {remainingAllocation} remaining
              unallocated seats.
            </p>
            {capacityError ? (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {capacityError}
              </p>
            ) : null}
          </FormField>
          <FormField label="Registration opens">
            <Input
              type="datetime-local"
              value={
                localDateTime(form.registrationStartsAt)
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  registrationStartsAt: e.target.value
                    ? new Date(e.target.value).toISOString()
                    : undefined,
                })
              }
            />
          </FormField>
          <FormField label="Registration closes">
            <Input
              type="datetime-local"
              min={
                localDateTime(form.registrationStartsAt) || undefined
              }
              value={localDateTime(form.registrationEndsAt)}
              onChange={(e) =>
                setForm({
                  ...form,
                  registrationEndsAt: e.target.value
                    ? new Date(e.target.value).toISOString()
                    : undefined,
                })
              }
            />
          </FormField>
          <Button
            type="submit"
            disabled={
              create.isPending ||
              remainingAllocation === 0 ||
              capacityOverride.length === 0
            }
          >
            {create.isPending ? "Adding…" : "Add free ticket"}
          </Button>
          {create.isError ? (
            <p className="text-sm text-red-600">{create.error.message}</p>
          ) : null}
        </form>
      </div>
    </OrganizationDashboardLayout>
  );
};
