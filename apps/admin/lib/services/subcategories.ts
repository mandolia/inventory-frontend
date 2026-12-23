import "server-only";
import type { Paginated, StatusInput, SubCategoryItem } from "@shopease/shared";
import { http } from "@/lib/axios";

const subCategoryPath = (id: string) => `/api/subcategories/${encodeURIComponent(id)}`;
const multipart = { headers: { "Content-Type": "multipart/form-data" } };

/** GET /api/subcategories?all=true[&category=id] — includes inactive sub-categories. */
export async function getAllSubCategories(category?: string) {
  return (await http.get<SubCategoryItem[]>("/api/subcategories", { all: true, ...(category && { category }) })).data;
}

/** GET /api/subcategories/:id */
export async function getSubCategory(id: string) {
  return (await http.get<SubCategoryItem>(subCategoryPath(id))).data;
}

/** POST /api/subcategories — multipart: name, description, category, isActive, image? */
export function createSubCategory(payload: FormData) {
  return http.post<SubCategoryItem, FormData>("/api/subcategories", payload, multipart);
}

/** PUT /api/subcategories/:id — multipart: name, description, category, isActive, image?, removeImage? */
export function updateSubCategory(id: string, payload: FormData) {
  return http.put<SubCategoryItem, FormData>(subCategoryPath(id), payload, multipart);
}

/** DELETE /api/subcategories/:id */
export function deleteSubCategory(id: string) {
  return http.delete<{ id: string }>(subCategoryPath(id));
}

/** PATCH /api/subcategories/:id/status — hides / shows the sub-category and its products */
export function setSubCategoryStatus(id: string, isActive: boolean) {
  return http.patch<SubCategoryItem, StatusInput>(`${subCategoryPath(id)}/status`, { isActive });
}

/** GET /api/subcategories?all=true&page&limit&q&category — one page for the admin list. */
export async function getSubCategoriesPage(params: {
  page: number;
  limit: number;
  q?: string;
  category?: string;
}): Promise<Paginated<SubCategoryItem>> {
  const query = Object.fromEntries(Object.entries({ all: true, ...params }).filter(([, v]) => v !== undefined && v !== ""));
  const res = await http.get<SubCategoryItem[]>("/api/subcategories", query);
  return { items: res.data, meta: res.meta! };
}
