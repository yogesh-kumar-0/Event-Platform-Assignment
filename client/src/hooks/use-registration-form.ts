import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchRegistrationForm,
  saveRegistrationForm,
} from "../services/registration-form.service";
import type { RegistrationFormDefinition } from "../types/registration-form";
export const useRegistrationForm = (eventId?: string) =>
  useQuery({
    queryKey: ["registration-form", eventId],
    queryFn: () => fetchRegistrationForm(eventId!),
    enabled: Boolean(eventId),
  });
export const useSaveRegistrationForm = (eventId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (
      form: Omit<RegistrationFormDefinition, "_id" | "eventId" | "version">,
    ) => saveRegistrationForm({ eventId, form }),
    onSuccess: (data) =>
      client.setQueryData(["registration-form", eventId], data),
  });
};
