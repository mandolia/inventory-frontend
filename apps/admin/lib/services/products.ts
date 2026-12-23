import "server-only";
import type { Paginated, Product, ProductInput, StatusInput } from "@shopease/shared";
import { http } from "@/lib/axios";

const productPath = (id: string) => `/api/products/${encodeURIComponent(id)}`;

/** GET /api/products?all=true — includes inactive products (admin). */
export async function getAllProducts() {
  return (await http.get<Product[]>("/api/products", { all: true })).data;
}

/** GET /api/products/:id */
export async function getProduct(id: string) {
  return (await http.get<Product>(productPath(id))).data;
}

/** POST /api/products */
export function createProduct(payload: ProductInput) {
  return http.post<Product, ProductInput>("/api/products", payload);
}

/** PUT /api/products/:id — full update */
export function updateProduct(id: string, payload: ProductInput) {
  return http.put<Product, ProductInput>(productPath(id), payload);
}

/** PATCH /api/products/:id — partial update */
export function patchProduct(id: string, payload: Partial<ProductInput>) {
  return http.patch<Product, Partial<ProductInput>>(productPath(id), payload);
}

/** DELETE /api/products/:id */
export function deleteProduct(id: string) {
  return http.delete<{ id: string }>(productPath(id));
}

/** PATCH /api/products/:id/status — turn the product on or off */
export function setProductStatus(id: string, isActive: boolean) {
  return http.patch<Product, StatusInput>(`${productPath(id)}/status`, { isActive });
}

/** GET /api/products?all=true&page&limit — one page for the admin list, with filters. */
export async function getProductsPage(params: {
  page: number;
  limit: number;
  q?: string;
  category?: string;
  subCategory?: string;
  status?: string;
}): Promise<Paginated<Product>> {
  const query = Object.fromEntries(Object.entries({ all: true, ...params }).filter(([, v]) => v !== undefined && v !== ""));
  const res = await http.get<Product[]>("/api/products", query);
  return { items: res.data, meta: res.meta! };
}
