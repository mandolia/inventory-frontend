import "server-only";
import type { ColorBulkDelete, ColorImport, ColorImportResult, ColorInput, ColorItem, ColorTypeSummary, Paginated, StatusInput } from "@shopease/shared";
import { http } from "@/lib/axios";

/** Limits a request to one product category, or one of its sub-categories. */
export type ColorScope = { category?: string; subCategory?: string };

const scopeParams = ({ category, subCategory }: ColorScope) => ({ ...(category && { category }), ...(subCategory && { subCategory }) });
const colorPath = (id: string) => `/api/colors/${encodeURIComponent(id)}`;

/** GET /api/colors[?type&category&subCategory] — every colour (of that type and scope), including inactive ones. */
export async function getAllColors(type?: string, scope: ColorScope = {}) {
  return (await http.get<ColorItem[]>("/api/colors", { ...(type && { type }), ...scopeParams(scope) })).data;
}

/** GET /api/colors?page&limit&q&type&status — one page for the admin list. */
export async function getColorsPage(params: {
  page: number;
  limit: number;
  q?: string;
  type?: string;
  category?: string;
  subCategory?: string;
  status?: string;
}): Promise<Paginated<ColorItem>> {
  const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
  const res = await http.get<ColorItem[]>("/api/colors", query);
  return { items: res.data, meta: res.meta! };
}

/** GET /api/colors/types[?category&subCategory] — types in use, with their number of colours (in that scope). */
export async function getColorTypes(scope: ColorScope = {}) {
  return (await http.get<ColorTypeSummary[]>("/api/colors/types", scopeParams(scope))).data;
}

/** GET /api/colors/:id */
export async function getColor(id: string) {
  return (await http.get<ColorItem>(colorPath(id))).data;
}

/** POST /api/colors */
export function createColor(payload: ColorInput) {
  return http.post<ColorItem, ColorInput>("/api/colors", payload);
}

/** PUT /api/colors/:id */
export function updateColor(id: string, payload: ColorInput) {
  return http.put<ColorItem, ColorInput>(colorPath(id), payload);
}

/** DELETE /api/colors/:id — products using it are kept, without a colour */
export function deleteColor(id: string) {
  return http.delete<{ id: string }>(colorPath(id));
}

/** POST /api/colors/bulk-delete — the given colours, or every colour matching the filters */
export function deleteColors(payload: ColorBulkDelete) {
  return http.post<{ deleted: number }, ColorBulkDelete>("/api/colors/bulk-delete", payload);
}

/** PATCH /api/colors/:id/status */
export function setColorStatus(id: string, isActive: boolean) {
  return http.patch<ColorItem, StatusInput>(`${colorPath(id)}/status`, { isActive });
}

/** POST /api/colors/import — adds new codes and updates existing ones of a single type */
export function importColors(payload: ColorImport) {
  return http.post<ColorImportResult, ColorImport>("/api/colors/import", payload);
}
