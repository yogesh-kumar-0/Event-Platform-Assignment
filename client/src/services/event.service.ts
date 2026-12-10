import type {
  DashboardSummary,
  EventListResponse,
  EventRecord,
} from "../types/event";
import { apiClient } from "./api-client";

export type EventPayload = {
  title: string;
  description?: string;
  category: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  locationType: "online" | "offline";
  venue?: {
    name?: string;
    address?: string;
    city?: string;
    country?: string;
    onlineUrl?: string;
  };
  organizer: string;
  contactEmail: string;
  contactPhone?: string;
  capacity: number;
  bannerAssetId?: string;
  logoAssetId?: string;
  status: "draft" | "published";
};
export const fetchDashboardSummary = () =>
  apiClient<DashboardSummary>("/events/dashboard");
export const fetchEvents = (page = 1, pageSize = 10) =>
  apiClient<EventListResponse>(`/events?page=${page}&pageSize=${pageSize}`);
export const fetchAllEvents = async () => {
  const first = await fetchEvents(1, 100);
  const remaining = await Promise.all(
    Array.from({ length: first.pagination.pages - 1 }, (_, index) =>
      fetchEvents(index + 2, 100),
    ),
  );
  return [first, ...remaining].flatMap((page) => page.items);
};
export const fetchEvent = (eventId: string) =>
  apiClient<EventRecord>(`/events/${eventId}`);
export const createEvent = (payload: EventPayload) =>
  apiClient<EventRecord>("/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateEvent = (eventId: string, payload: Partial<EventPayload>) =>
  apiClient<EventRecord>(`/events/${eventId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const setEventPublishing = (
  eventId: string,
  action: "publish" | "unpublish" | "close" | "open" | "cancel",
) =>
  apiClient<EventRecord>(`/events/${eventId}/publishing`, {
    method: "POST",
    body: JSON.stringify({ action }),
  });
export const deleteEvent = (eventId: string) =>
  apiClient<void>(`/events/${eventId}`, { method: "DELETE" });
