import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  fetchCurrentUser,
  login,
  logout,
  resendVerification,
  signup,
  verifyEmail,
  type SignupPayload,
} from "../services/auth.service";
export const useCurrentUser = () =>
  useQuery({
    queryKey: ["current-user"],
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 60_000,
  });
export const useLogin = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: () =>
      void client.invalidateQueries({ queryKey: ["current-user"] }),
  });
};
export const useSignup = () =>
  useMutation({ mutationFn: (payload: SignupPayload) => signup(payload) });
export const useVerifyEmail = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: verifyEmail,
    onSuccess: () =>
      void client.invalidateQueries({ queryKey: ["current-user"] }),
  });
};
export const useResendVerification = () =>
  useMutation({ mutationFn: resendVerification });
export const useLogout = () => {
  const client = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      client.clear();
      navigate("/login", { replace: true });
    },
  });
};
