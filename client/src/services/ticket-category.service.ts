import type { TicketCategory, TicketStatus } from "../types/ticket-category";
import { apiClient } from "./api-client";
export interface TicketCategoryPayload {
  name: string;
  description?: string;
  capacity: number;
  registrationStartsAt?: string;
  registrationEndsAt?: string;
  status: TicketStatus;
  metadata?: { color?: string; sortOrder?: number };
}
export const fetchTickets = (eventId: string) =>
  apiClient<TicketCategory[]>(`/events/${eventId}/tickets`);
export const createTicket = ({
  eventId,
  payload,
}: {
  eventId: string;
  payload: TicketCategoryPayload;
}) =>
  apiClient<TicketCategory>(`/events/${eventId}/tickets`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateTicket = ({
  eventId,
  ticketId,
  payload,
}: {
  eventId: string;
  ticketId: string;
  payload: Partial<TicketCategoryPayload>;
}) =>
  apiClient<TicketCategory>(`/events/${eventId}/tickets/${ticketId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const deleteTicket = ({
  eventId,
  ticketId,
}: {
  eventId: string;
  ticketId: string;
}) =>
  apiClient<void>(`/events/${eventId}/tickets/${ticketId}`, {
    method: "DELETE",
  });
