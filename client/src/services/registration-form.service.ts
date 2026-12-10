import { apiClient } from "./api-client";
import type { RegistrationFormDefinition } from "../types/registration-form";
export const fetchRegistrationForm = (eventId: string) =>
  apiClient<RegistrationFormDefinition>(`/events/${eventId}/form`);
export const saveRegistrationForm = ({
  eventId,
  form,
}: {
  eventId: string;
  form: Omit<RegistrationFormDefinition, "_id" | "eventId" | "version">;
}) =>
  apiClient<RegistrationFormDefinition>(`/events/${eventId}/form`, {
    method: "PUT",
    body: JSON.stringify(form),
  });
