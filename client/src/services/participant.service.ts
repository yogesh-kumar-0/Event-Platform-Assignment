import type {
  ParticipantListResponse,
  ParticipantStats,
} from "../types/participant";
import { apiClient } from "./api-client";
export const fetchParticipants = (
  eventId: string,
  params: { page: number; search?: string; ticketCategoryId?: string },
) => {
  const query = new URLSearchParams({
    page: String(params.page),
    pageSize: "25",
    ...(params.search ? { search: params.search } : {}),
    ...(params.ticketCategoryId
      ? { ticketCategoryId: params.ticketCategoryId }
      : {}),
  });
  return apiClient<ParticipantListResponse>(
    `/events/${eventId}/registrations?${query}`,
  );
};
export const fetchOrganizationParticipants = (
  params: { page: number; search?: string },
) => {
  const query = new URLSearchParams({
    page: String(params.page),
    pageSize: "25",
    ...(params.search ? { search: params.search } : {}),
  });
  return apiClient<ParticipantListResponse>(`/participants?${query}`);
};
export const fetchParticipantStats = (eventId: string) =>
  apiClient<ParticipantStats>(`/events/${eventId}/registrations/stats`);
