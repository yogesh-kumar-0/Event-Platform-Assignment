export interface ParticipantRecord {
  registrationId: string;
  participant: { name: string; email: string; phone?: string };
  ticketCategoryId?: { name?: string } | string;
  status: string;
  registeredAt: string;
}
export interface ParticipantListResponse {
  items: ParticipantRecord[];
  pagination: { page: number; pageSize: number; total: number; pages: number };
}
export interface ParticipantStats {
  total: number;
  capacity: number;
  remainingSeats: number;
  byTicket: Array<{
    ticketCategoryId?: string;
    name: string;
    count: number;
  }>;
  overTime: Array<{ _id: string; count: number }>;
}
