import type { Product, ProductInput } from "@shopease/shared";
import { http } from "@/lib/axios";
import type { ProductQuery } from "@/lib/payloads";

/** GET /api/products?category=&q= */
export function getProducts(query?: ProductQuery) {
  return http.get<Product[]>("/api/products", query);
}

/** GET /api/products/:id */
export function getProduct(id: string) {
  return http.get<Product>(`/api/products/${id}`);
}

/** POST /api/products (admin) */
export function createProduct(payload: ProductInput) {
  return http.post<Product, ProductInput>("/api/products", payload);
}

/** PUT /api/products/:id (admin) — full update */
export function updateProduct(id: string, payload: ProductInput) {
  return http.put<Product, ProductInput>(`/api/products/${id}`, payload);
}

/** PATCH /api/products/:id (admin) — partial update */
export function patchProduct(id: string, payload: Partial<ProductInput>) {
  return http.patch<Product, Partial<ProductInput>>(`/api/products/${id}`, payload);
}

/** DELETE /api/products/:id (admin) */
export function deleteProduct(id: string) {
  return http.delete<{ id: string }>(`/api/products/${id}`);
}

/** GET /api/products?ids= — current details of the given products (hidden or deleted ones are left out). */
export function getProductsByIds(ids: string[]) {
  return http.get<Product[]>("/api/products", { ids: ids.join(",") });
}
