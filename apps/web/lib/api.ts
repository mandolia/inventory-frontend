import type { ApiResponse, CategoryItem, Product } from "@shopease/shared";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

/**
 * Fetches active products from the API. Always fresh, so admin edits show up immediately.
 * Optional filters: category / subCategory (id or slug), group (the variants of one product).
 * Every variant (size / colour) is an entry of its own: see groupVariants.
 */
export async function getProducts(filter: { category?: string; subCategory?: string; group?: string } = {}): Promise<Product[]> {
  const params = new URLSearchParams(Object.entries(filter).filter((e): e is [string, string] => !!e[1]));
  const res = await fetch(`${API_URL}/api/products${params.size ? `?${params}` : ""}`, { cache: "no-store" });
  const body = (await res.json()) as ApiResponse<Product[]>;
  if (!res.ok || !body.success) throw new Error(body.message ?? `API responded with ${res.status}`);
  return body.data;
}

/** Fetches one active product. Returns null when it does not exist or is hidden. */
export async function getProduct(id: string): Promise<Product | null> {
  const res = await fetch(`${API_URL}/api/products/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  const body = (await res.json()) as ApiResponse<Product>;
  if (!res.ok || !body.success) throw new Error(body.message ?? `API responded with ${res.status}`);
  // Hidden products (or ones in an inactive category) are not for sale: treat them as missing.
  return body.data.isAvailable ? body.data : null;
}

/** Fetches active categories from the API. Image paths are made absolute. */
export async function getCategories(): Promise<CategoryItem[]> {
  const res = await fetch(`${API_URL}/api/categories`, { cache: "no-store" });
  const body = (await res.json()) as ApiResponse<CategoryItem[]>;
  if (!res.ok || !body.success) throw new Error(body.message ?? `API responded with ${res.status}`);
  // Images are loaded by the browser, so use the public API URL.
  const publicUrl = process.env.NEXT_PUBLIC_API_URL ?? API_URL;
  return body.data.map((c) => ({ ...c, image: c.image && `${publicUrl}${c.image}` }));
}
