import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useCurrentUser } from "../hooks/use-auth";
import { LoadingState } from "./ui/states";
export const AuthGuard = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const user = useCurrentUser();
  if (user.isLoading) return <LoadingState />;
  if (user.isError || !user.data)
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  return children;
};
