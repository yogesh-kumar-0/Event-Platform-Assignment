import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  adminLogin,
  adminLogout,
  fetchAdminEvents,
  fetchAdminOrganizations,
  fetchAdminOverview,
  fetchAdminUser,
  resendAdminOtp,
  setAdminOrganizationStatus,
  takeDownAdminEvent,
  verifyAdminOtp,
} from "../services/admin.service";

export const useAdminCurrentUser = () =>
  useQuery({
    queryKey: ["admin-user"],
    queryFn: fetchAdminUser,
    retry: false,
    staleTime: 30_000,
  });

export const useAdminLogin = () => {
  return useMutation({ mutationFn: adminLogin });
};

export const useVerifyAdminOtp = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyAdminOtp,
    onSuccess: async () => {
      const user = await fetchAdminUser();
      queryClient.setQueryData(["admin-user"], user);
    },
  });
};

export const useResendAdminOtp = () =>
  useMutation({ mutationFn: resendAdminOtp });

export const useAdminOverview = () =>
  useQuery({
    queryKey: ["admin-overview"],
    queryFn: fetchAdminOverview,
  });

export const useAdminOrganizations = (filters: {
  page: number;
  pageSize: number;
  search: string;
  status: string;
}) =>
  useQuery({
    queryKey: ["admin-organizations", filters],
    queryFn: () => fetchAdminOrganizations(filters),
  });

export const useSetAdminOrganizationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      isActive,
    }: {
      organizationId: string;
      isActive: boolean;
    }) => setAdminOrganizationStatus(organizationId, isActive),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-organizations"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
  });
};

export const useAdminEvents = (filters: {
  page: number;
  pageSize: number;
  search: string;
  status: string;
}) =>
  useQuery({
    queryKey: ["admin-events", filters],
    queryFn: () => fetchAdminEvents(filters),
  });

export const useTakeDownAdminEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, reason }: { eventId: string; reason: string }) =>
      takeDownAdminEvent(eventId, reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
  });
};

export const useAdminLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: adminLogout,
    onSuccess: () => {
      queryClient.clear();
      navigate("/admin/login", { replace: true });
    },
  });
};
