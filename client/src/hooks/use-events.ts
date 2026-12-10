import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createEvent,
  fetchDashboardSummary,
  fetchEvent,
  fetchEvents,
  updateEvent,
  setEventPublishing,
  deleteEvent,
  type EventPayload,
} from "../services/event.service";

export const useDashboardSummary = () =>
  useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: fetchDashboardSummary,
    staleTime: 30_000,
  });
export const useEvents = (page: number) =>
  useQuery({
    queryKey: ["events", page],
    queryFn: () => fetchEvents(page),
    staleTime: 30_000,
  });
export const useEvent = (eventId?: string) =>
  useQuery({
    queryKey: ["event", eventId],
    queryFn: () => fetchEvent(eventId!),
    enabled: Boolean(eventId),
    staleTime: 30_000,
  });
export const useCreateEvent = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["dashboard-summary"] });
      void client.invalidateQueries({ queryKey: ["events"] });
    },
  });
};
export const useUpdateEvent = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<EventPayload>) =>
      updateEvent(eventId, payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["dashboard-summary"] });
      void client.invalidateQueries({ queryKey: ["events"] });
      void client.invalidateQueries({ queryKey: ["event", eventId] });
    },
  });
};
export const useSetEventPublishing = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (
      action: "publish" | "unpublish" | "close" | "open" | "cancel",
    ) => setEventPublishing(eventId, action),
    onSuccess: (data) => {
      client.setQueryData(["event", eventId], data);
      void client.invalidateQueries({ queryKey: ["events"] });
      void client.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
  });
};
export const useDeleteEvent = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["events"] });
      void client.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
  });
};
