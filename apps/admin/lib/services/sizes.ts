import "server-only";
import type { Paginated, SizeInput, SizeItem, StatusInput } from "@shopease/shared";
import { http } from "@/lib/axios";

const sizePath = (id: string) => `/api/sizes/${encodeURIComponent(id)}`;

/** GET /api/sizes — every size, including inactive ones. */
export async function getAllSizes() {
  return (await http.get<SizeItem[]>("/api/sizes")).data;
}

/** GET /api/sizes?page&limit&q&status — one page for the admin list. */
export async function getSizesPage(params: { page: number; limit: number; q?: string; status?: string }): Promise<Paginated<SizeItem>> {
  const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
  const res = await http.get<SizeItem[]>("/api/sizes", query);
  return { items: res.data, meta: res.meta! };
}

/** GET /api/sizes/:id */
export async function getSize(id: string) {
  return (await http.get<SizeItem>(sizePath(id))).data;
}

/** POST /api/sizes */
export function createSize(payload: SizeInput) {
  return http.post<SizeItem, SizeInput>("/api/sizes", payload);
}

/** PUT /api/sizes/:id */
export function updateSize(id: string, payload: SizeInput) {
  return http.put<SizeItem, SizeInput>(sizePath(id), payload);
}

/** DELETE /api/sizes/:id — products using it are kept, without a size */
export function deleteSize(id: string) {
  return http.delete<{ id: string }>(sizePath(id));
}

/** PATCH /api/sizes/:id/status */
export function setSizeStatus(id: string, isActive: boolean) {
  return http.patch<SizeItem, StatusInput>(`${sizePath(id)}/status`, { isActive });
}
