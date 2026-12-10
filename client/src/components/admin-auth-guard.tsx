import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAdminCurrentUser } from "../hooks/use-admin";
import { LoadingState } from "./ui/states";

export const AdminAuthGuard = ({ children }: { children: ReactNode }) => {
  const admin = useAdminCurrentUser();
  if (admin.isLoading) return <LoadingState />;
  if (admin.isError || !admin.data)
    return <Navigate to="/admin/login" replace />;
  return children;
};
