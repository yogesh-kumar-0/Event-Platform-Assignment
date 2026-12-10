import { apiClient } from "./api-client";

export interface AdminUser {
  userId: string;
  name: string;
  email: string;
}

export interface AdminOverview {
  totalOrganizations: number;
  activeOrganizations: number;
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
}

export interface PaginationData {
  page: number;
  pageSize: number;
  total: number;
  pages: number;
}

export interface AdminPage<T> {
  items: T[];
  pagination: PaginationData;
}

export interface AdminOrganization {
  _id: string;
  name: string;
  slug: string;
  contactEmail: string;
  isActive: boolean;
  createdAt: string;
  owner: { name: string; email: string } | null;
}

export interface AdminEvent {
  _id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "cancelled" | "completed";
  startsAt: string;
  createdAt: string;
  capacity: number;
  registeredCount: number;
  remainingSeats: number;
  organization: { name: string; isActive: boolean } | null;
  moderation: { reason: string; takenDownAt: string } | null;
}

interface ListFilters {
  page: number;
  pageSize: number;
  search: string;
  status: string;
}

const queryString = (filters: ListFilters) =>
  new URLSearchParams({
    page: String(filters.page),
    pageSize: String(filters.pageSize),
    search: filters.search,
    status: filters.status,
  }).toString();

export const adminLogin = (payload: { email: string; password: string }) =>
  apiClient<{ requiresOtp: true }>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const verifyAdminOtp = (payload: { otp: string }) =>
  apiClient<{ redirect: string }>("/admin/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const resendAdminOtp = (payload: {
  email: string;
  password: string;
}) =>
  apiClient<{ message: string }>("/admin/auth/resend-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const fetchAdminUser = () =>
  apiClient<AdminUser>("/admin/auth/me");

export const fetchAdminOverview = () =>
  apiClient<AdminOverview>("/admin/overview");

export const fetchAdminOrganizations = (filters: ListFilters) =>
  apiClient<AdminPage<AdminOrganization>>(
    `/admin/organizations?${queryString(filters)}`,
  );

const fetchAllAdminPages = async <T>(
  fetchPage: (page: number, pageSize: number) => Promise<AdminPage<T>>,
): Promise<T[]> => {
  const first = await fetchPage(1, 100);
  const remaining = await Promise.all(
    Array.from({ length: first.pagination.pages - 1 }, (_, index) =>
      fetchPage(index + 2, 100),
    ),
  );
  return [first, ...remaining].flatMap((page) => page.items);
};

export const fetchAllAdminOrganizations = (filters: {
  search: string;
  status: string;
}) =>
  fetchAllAdminPages((page, pageSize) =>
    fetchAdminOrganizations({ ...filters, page, pageSize }),
  );

export const setAdminOrganizationStatus = (
  organizationId: string,
  isActive: boolean,
) =>
  apiClient<AdminOrganization>(`/admin/organizations/${organizationId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });

export const fetchAdminEvents = (filters: ListFilters) =>
  apiClient<AdminPage<AdminEvent>>(`/admin/events?${queryString(filters)}`);

export const fetchAllAdminEvents = (filters: {
  search: string;
  status: string;
}) =>
  fetchAllAdminPages((page, pageSize) =>
    fetchAdminEvents({ ...filters, page, pageSize }),
  );

export const takeDownAdminEvent = (eventId: string, reason: string) =>
  apiClient<AdminEvent>(`/admin/events/${eventId}/takedown`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });

export const adminLogout = () =>
  apiClient<void>("/admin/auth/logout", { method: "POST" });
