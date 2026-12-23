import { http, tokenStore } from "@/lib/axios";
import type { ForgotPasswordPayload, LoginPayload, SignupPayload } from "@/lib/payloads";

export type LoginResponse = { token: string; expiresIn: number };

/** POST /api/auth/login — stores the returned token for later requests. */
export async function login(payload: LoginPayload) {
  const res = await http.post<LoginResponse, LoginPayload>("/api/auth/login", payload);
  tokenStore.set(res.data.token);
  return res;
}

/** POST /api/auth/signup — endpoint must be provided by the backend API. */
export function signup(payload: SignupPayload) {
  return http.post<{ ok: boolean }, SignupPayload>("/api/auth/signup", payload);
}

/** POST /api/auth/forgot-password — endpoint must be provided by the backend API. */
export function forgotPassword(payload: ForgotPasswordPayload) {
  return http.post<{ ok: boolean }, ForgotPasswordPayload>("/api/auth/forgot-password", payload);
}

/** GET /api/auth/me */
export function me() {
  return http.get<{ ok: boolean }>("/api/auth/me");
}

export function logout() {
  tokenStore.clear();
}
