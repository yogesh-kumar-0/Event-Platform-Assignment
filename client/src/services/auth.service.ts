import { apiClient, API_URL } from "./api-client";
export interface AuthUser {
  userId: string;
}
export interface SignupPayload {
  organizationName: string;
  email: string;
  phone?: string;
  password: string;
  description?: string;
}
export const fetchCurrentUser = () => apiClient<AuthUser>("/auth/me");
export const login = (payload: { email: string; password: string }) =>
  apiClient<{ redirect: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const signup = (payload: SignupPayload) =>
  apiClient<{ message: string }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const verifyEmail = (payload: { email: string; otp: string }) =>
  apiClient<{ redirect: string }>("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const resendVerification = (payload: { email: string }) =>
  apiClient<{ message: string }>("/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const logout = () => apiClient<void>("/auth/logout", { method: "POST" });
export const completeProfile = (payload: {
  organizationName: string;
  phone?: string;
  description?: string;
}) =>
  apiClient<{ redirect: string }>("/auth/complete-profile", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const googleAuthUrl = () =>
  `${API_URL}/auth/google`;
