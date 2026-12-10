import { useMutation, useQuery } from "@tanstack/react-query";
import {
  fetchPublicEvent,
  submitPublicRegistration,
} from "../services/public-event.service";
import type { PublicRegistrationPayload } from "../services/public-event.service";
export const usePublicEvent = (slug?: string) =>
  useQuery({
    queryKey: ["public-event", slug],
    queryFn: () => fetchPublicEvent(slug!),
    enabled: Boolean(slug),
  });
export const useSubmitPublicRegistration = (slug: string) =>
  useMutation({
    mutationFn: ({
      payload,
      submissionKey,
    }: {
      payload: PublicRegistrationPayload;
      submissionKey: string;
    }) => submitPublicRegistration(slug, payload, submissionKey),
  });
