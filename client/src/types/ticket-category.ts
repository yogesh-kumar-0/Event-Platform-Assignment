export type TicketStatus = "active" | "inactive";
export interface TicketCategory {
  _id: string;
  eventId: string;
  name: string;
  slug: string;
  description?: string;
  capacity: number;
  allocatedCount: number;
  remainingSeats: number;
  registrationStartsAt?: string;
  registrationEndsAt?: string;
  status: TicketStatus;
  metadata: { color?: string; sortOrder: number };
}
