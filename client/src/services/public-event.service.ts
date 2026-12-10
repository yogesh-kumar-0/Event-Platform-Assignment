import type {
  PublicEventResponse,
  RegistrationResult,
} from "../types/public-event";
import { apiClient } from "./api-client";

export interface PublicRegistrationPayload {
  participant: { name: string; email: string; phone?: string };
  ticketCategoryId: string;
  answers: Record<string, unknown>;
}

export const fetchPublicEvent = (slug: string) =>
  apiClient<PublicEventResponse>(`/public/events/${encodeURIComponent(slug)}`);
export const submitPublicRegistration = (
  slug: string,
  payload: PublicRegistrationPayload,
  submissionKey: string,
) =>
  apiClient<RegistrationResult>(
    `/public/events/${encodeURIComponent(slug)}/registrations`,
    {
      method: "POST",
      headers: { "Idempotency-Key": submissionKey },
      body: JSON.stringify({ ...payload, submissionKey }),
    },
  );
