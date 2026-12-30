import "server-only";
import type { CategoryItem, Paginated, StatusInput } from "@shopease/shared";
import { BASE_URL, http } from "@/lib/axios";
import { imageSrc } from "@/lib/images";
import { getAllSubCategories } from "./subcategories";

const categoryPath = (id: string) => `/api/categories/${encodeURIComponent(id)}`;
const multipart = { headers: { "Content-Type": "multipart/form-data" } };

/** Where the browser reaches the API, for images stored there. See imageSrc. */
export function imageBase() {
  // PUBLIC_API_URL: where the browser reaches the API (differs from API_URL inside Docker).
  return process.env.PUBLIC_API_URL ?? BASE_URL;
}

/** Address of an uploaded image (as returned by the API), or undefined when there is none. */
export function imageUrl(image?: string) {
  return image ? imageSrc(image, imageBase()) : undefined;
}

/** GET /api/categories?all=true — includes inactive categories, with subCategoryCount. */
export async function getAllCategories() {
  return (await http.get<CategoryItem[]>("/api/categories", { all: true })).data;
}

/** GET /api/categories/:id */
export async function getCategory(id: string) {
  return (await http.get<CategoryItem>(categoryPath(id))).data;
}

/** POST /api/categories — multipart: name, description, isActive, image? */
export function createCategory(payload: FormData) {
  return http.post<CategoryItem, FormData>("/api/categories", payload, multipart);
}

/** PUT /api/categories/:id — multipart: name, description, isActive, image?, removeImage? */
export function updateCategory(id: string, payload: FormData) {
  return http.put<CategoryItem, FormData>(categoryPath(id), payload, multipart);
}

/** DELETE /api/categories/:id */
export function deleteCategory(id: string) {
  return http.delete<{ id: string }>(categoryPath(id));
}

/** Category and sub-category choices for the product form. */
export async function getCategoryOptions() {
  const [categories, subCategories] = await Promise.all([getAllCategories(), getAllSubCategories()]);
  return {
    categories: categories.map((c) => ({ id: c.id, name: c.name, isActive: c.isActive })),
    subCategories: subCategories.map((s) => ({ id: s.id, name: s.name, isActive: s.isActive, category: s.category?.id })),
  };
}

/** PATCH /api/categories/:id/status — hides / shows the category with its sub-categories and products */
export function setCategoryStatus(id: string, isActive: boolean) {
  return http.patch<CategoryItem, StatusInput>(`${categoryPath(id)}/status`, { isActive });
}

/** GET /api/categories?all=true&page&limit&q — one page for the admin list. */
export async function getCategoriesPage(params: { page: number; limit: number; q?: string }): Promise<Paginated<CategoryItem>> {
  const res = await http.get<CategoryItem[]>("/api/categories", { all: true, ...params, ...(!params.q && { q: undefined }) });
  return { items: res.data, meta: res.meta! };
}
