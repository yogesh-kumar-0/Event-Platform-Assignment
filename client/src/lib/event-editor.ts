import type { EventPayload } from "../services/event.service";
import type { EventRecord } from "../types/event";

export type EventEditorFields = Pick<
  EventPayload,
  | "title"
  | "description"
  | "category"
  | "locationType"
  | "organizer"
  | "contactEmail"
  | "contactPhone"
  | "capacity"
> & {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  venueName?: string;
  address?: string;
  onlineUrl?: string;
};

const localDateTimeParts = (value: string) => {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  const local = date.toISOString();
  return { date: local.slice(0, 10), time: local.slice(11, 16) };
};

export const eventToEditorFields = (event: EventRecord) => {
  const starts = localDateTimeParts(event.startsAt);
  const ends = localDateTimeParts(event.endsAt);
  return {
    title: event.title,
    description: event.description ?? "",
    category: event.category,
    startDate: starts.date,
    endDate: ends.date,
    startTime: starts.time,
    endTime: ends.time,
    locationType: event.locationType,
    venueName: event.venue?.name ?? "",
    address: event.venue?.address ?? "",
    onlineUrl: event.venue?.onlineUrl ?? "",
    organizer: event.organizer,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone ?? "",
    capacity: event.capacity,
  };
};

export const eventEditorPayload = (
  values: EventEditorFields,
  existing?: Pick<EventRecord, "timezone" | "venue">,
): Omit<EventPayload, "status"> => ({
  title: values.title,
  description: values.description || undefined,
  category: values.category,
  startsAt: new Date(
    `${values.startDate}T${values.startTime}`,
  ).toISOString(),
  endsAt: new Date(`${values.endDate}T${values.endTime}`).toISOString(),
  timezone:
    existing?.timezone ||
    Intl.DateTimeFormat().resolvedOptions().timeZone ||
    "UTC",
  locationType: values.locationType,
  venue: {
    ...existing?.venue,
    name: values.venueName || undefined,
    address: values.address || undefined,
    onlineUrl: values.onlineUrl || undefined,
  },
  organizer: values.organizer,
  contactEmail: values.contactEmail,
  contactPhone: values.contactPhone || undefined,
  capacity: values.capacity,
});
