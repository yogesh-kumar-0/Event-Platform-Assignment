import { apiClient } from "./api-client";
import type { EventPageConfig } from "../types/event-page";
export const fetchEventPage = (eventId: string) =>
  apiClient<EventPageConfig>(`/events/${eventId}/page`);
export const saveEventPage = ({
  eventId,
  config,
}: {
  eventId: string;
  config: Omit<EventPageConfig, "_id" | "eventId">;
}) =>
  apiClient<EventPageConfig>(`/events/${eventId}/page`, {
    method: "PUT",
    body: JSON.stringify(config),
  });
