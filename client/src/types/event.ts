export type EventStatus = "draft" | "published" | "cancelled" | "completed";
export interface EventRecord {
  _id: string;
  organizationId: string;
  title: string;
  description?: string;
  category: string;
  slug: string;
  status: EventStatus;
  startsAt: string;
  endsAt: string;
  timezone: string;
  locationType: "online" | "offline";
  venue?: {
    name?: string;
    address?: string;
    city?: string;
    country?: string;
    onlineUrl?: string;
  };
  organizer: string;
  contactEmail: string;
  contactPhone?: string;
  capacity: number;
  registeredCount: number;
  remainingSeats?: number;
  bannerAssetId?: string;
  logoAssetId?: string;
  bannerUrl?: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
}
export interface EventListResponse {
  items: EventRecord[];
  pagination: { page: number; pageSize: number; total: number; pages: number };
}
export interface DashboardSummary {
  totals: {
    totalEvents: number;
    activeEvents: number;
    totalRegistrations: number;
    upcomingEvents: number;
    pastEvents: number;
  };
  registrationTrend: Array<{ month: string; registrations: number }>;
  upcomingEvents: EventRecord[];
  recentRegistrations: Array<{
    registrationId: string;
    participant: { name: string; email: string };
    registeredAt: string;
    status: string;
    eventId: { title: string } | string;
  }>;
}
