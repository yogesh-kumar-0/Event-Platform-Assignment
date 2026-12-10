import type { EventRecord } from "./event";
import type { EventPageConfig } from "./event-page";
import type { FormFieldDefinition } from "./registration-form";

export interface PublicTicket {
  _id: string;
  name: string;
  description?: string;
  capacity: number;
  allocatedCount: number;
  remainingSeats: number;
  registrationStartsAt?: string;
  registrationEndsAt?: string;
  isAvailable: boolean;
}
export interface PublicEventResponse {
  event: EventRecord & { registrationsOpen: boolean };
  page: Omit<EventPageConfig, "eventId" | "_id"> | null;
  form: {
    fields: FormFieldDefinition[];
    submitLabel: string;
    confirmationMessage: string;
  } | null;
  tickets: PublicTicket[];
}
export interface RegistrationResult {
  registrationId: string;
  participantName?: string;
  eventTitle?: string;
  emailSent?: boolean;
  remainingSeats?: number;
  ticketRemainingSeats?: number;
  duplicate?: boolean;
}
