import { useQuery } from "@tanstack/react-query";
import {
  fetchOrganizationParticipants,
  fetchParticipantStats,
  fetchParticipants,
} from "../services/participant.service";
export const useParticipants = (
  eventId: string,
  page: number,
  search: string,
) =>
  useQuery({
    queryKey: ["participants", eventId, page, search],
    queryFn: () => fetchParticipants(eventId, { page, search }),
    enabled: Boolean(eventId),
  });
export const useOrganizationParticipants = (
  page: number,
  search: string,
  enabled = true,
) =>
  useQuery({
    queryKey: ["organization-participants", page, search],
    queryFn: () => fetchOrganizationParticipants({ page, search }),
    enabled,
  });
export const useParticipantStats = (eventId: string) =>
  useQuery({
    queryKey: ["participant-stats", eventId],
    queryFn: () => fetchParticipantStats(eventId),
    enabled: Boolean(eventId),
  });
