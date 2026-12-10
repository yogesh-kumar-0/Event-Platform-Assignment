import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchEventPage, saveEventPage } from "../services/event-page.service";
import type { EventPageConfig } from "../types/event-page";
export const useEventPage = (eventId?: string) =>
  useQuery({
    queryKey: ["event-page", eventId],
    queryFn: () => fetchEventPage(eventId!),
    enabled: Boolean(eventId),
  });
export const useSaveEventPage = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (config: Omit<EventPageConfig, "_id" | "eventId">) =>
      saveEventPage({ eventId, config }),
    onSuccess: (data) => {
      client.setQueryData(["event-page", eventId], data);
    },
  });
};
