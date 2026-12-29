import type { ProductInput } from "@shopease/shared";

/**
 * Payload builders: turn form state into the exact body the API expects.
 * Pages call these, then pass the result to a service function.
 */

export type ProductQuery = { category?: string; q?: string };
export function productQuery(category?: string, search?: string): ProductQuery {
  const query: ProductQuery = {};
  if (category) query.category = category;
  if (search?.trim()) query.q = search.trim();
  return query;
}

export function productPayload(input: ProductInput): ProductInput {
  return { ...input, name: input.name.trim(), description: input.description?.trim() ?? "" };
}
