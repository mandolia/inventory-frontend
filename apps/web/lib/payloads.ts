import type { ProductInput } from "@shopease/shared";

/**
 * Payload builders: turn form state into the exact body the API expects.
 * Pages call these, then pass the result to a service function.
 */

export type LoginPayload = { email: string; password: string };
export function loginPayload(email: string, password: string): LoginPayload {
  return { email: email.trim().toLowerCase(), password };
}

export type SignupPayload = { name: string; email: string; password: string };
export function signupPayload(form: {
  name: string;
  email: string;
  password: string;
}): SignupPayload {
  return { name: form.name.trim(), email: form.email.trim().toLowerCase(), password: form.password };
}

export type ForgotPasswordPayload = { email: string };
export function forgotPasswordPayload(email: string): ForgotPasswordPayload {
  return { email: email.trim().toLowerCase() };
}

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
