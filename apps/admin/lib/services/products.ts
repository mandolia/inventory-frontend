import "server-only";
import type { Paginated, Product, ProductGroupInput, ProductInput, StatusInput } from "@shopease/shared";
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

/** GET /api/products?all=true&group — the product with all its variants (sizes / colours), oldest first. */
export async function getVariants(product: Product) {
  if (!product.variantGroup) return [product];
  const variants = (await http.get<Product[]>("/api/products", { all: true, group: product.variantGroup })).data;
  // Ids grow over time, which keeps the order in which the variants were added.
  return variants.sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** POST /api/products/images — multipart: image. Returns the path to save with the product. */
export function uploadImage(payload: FormData) {
  return http.post<{ path: string }, FormData>("/api/products/images", payload, { headers: { "Content-Type": "multipart/form-data" } });
}

/** POST /api/products/group — a product with its variants */
export function createProduct(payload: ProductGroupInput) {
  return http.post<Product[], ProductGroupInput>("/api/products/group", payload);
}

/** PUT /api/products/:id/group — full update of the product that variant `id` belongs to, with all its variants */
export function updateProduct(id: string, payload: ProductGroupInput) {
  return http.put<Product[], ProductGroupInput>(`${productPath(id)}/group`, payload);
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
