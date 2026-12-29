import type { Customer, CustomerLoginInput, CustomerSession, ForgotPasswordInput, ResetPasswordInput, SignupInput } from "@shopease/shared";
import { http } from "@/lib/axios";

/** POST /api/auth/login */
export function login(payload: CustomerLoginInput) {
  return http.post<CustomerSession, CustomerLoginInput>("/api/auth/login", payload);
}

/** POST /api/auth/signup — creates the account and logs in. */
export function signup(payload: SignupInput) {
  return http.post<CustomerSession, SignupInput>("/api/auth/signup", payload);
}

/** POST /api/auth/forgot-password — emails a reset link if the account exists. */
export function forgotPassword(payload: ForgotPasswordInput) {
  return http.post<{ ok: boolean }, ForgotPasswordInput>("/api/auth/forgot-password", payload);
}

/** POST /api/auth/reset-password — `token` comes from the emailed link. */
export function resetPassword(payload: ResetPasswordInput) {
  return http.post<{ ok: boolean }, ResetPasswordInput>("/api/auth/reset-password", payload);
}

/** GET /api/auth/me — the logged-in customer; 401 when the login is no longer valid. */
export function me() {
  return http.get<Customer>("/api/auth/me");
}
