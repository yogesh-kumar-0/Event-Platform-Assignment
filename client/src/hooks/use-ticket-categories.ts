import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTicket,
  deleteTicket,
  fetchTickets,
  updateTicket,
  type TicketCategoryPayload,
} from "../services/ticket-category.service";
export const useTicketCategories = (eventId?: string) =>
  useQuery({
    queryKey: ["ticket-categories", eventId],
    queryFn: () => fetchTickets(eventId!),
    enabled: Boolean(eventId),
  });
export const useCreateTicket = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: TicketCategoryPayload) =>
      createTicket({ eventId, payload }),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ["ticket-categories", eventId] }),
  });
};
export const useUpdateTicket = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketId,
      payload,
    }: {
      ticketId: string;
      payload: Partial<TicketCategoryPayload>;
    }) => updateTicket({ eventId, ticketId, payload }),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ["ticket-categories", eventId] }),
  });
};
export const useDeleteTicket = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (ticketId: string) => deleteTicket({ eventId, ticketId }),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ["ticket-categories", eventId] }),
  });
};
