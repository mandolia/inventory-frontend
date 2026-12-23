import "server-only";
import { http } from "@/lib/axios";

export type LoginPayload = { email: string; password: string };
export type AdminProfile = { id: string; name: string; email: string; isActive: boolean; lastLoginAt?: string };
export type LoginResponse = { token: string; expiresIn: number; admin: AdminProfile };

/** GET /api/admin/auth/me */
export function me() {
  return http.get<AdminProfile>("/api/admin/auth/me");
}

/** POST /api/admin/auth/login — a 401 here means bad credentials, so don't redirect to /logout. */
export function login(payload: LoginPayload) {
  console.log("login payload", payload);
  return http.post<LoginResponse, LoginPayload>("/api/admin/auth/login", payload, { redirectOn401: false });
}
