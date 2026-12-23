"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  categoryInputSchema,
  productInputSchema,
  saleInputSchema,
  settingsInputSchema,
  subCategoryInputSchema,
  type ProductInput,
  type SaleInput,
} from "@shopease/shared";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { ApiError } from "./axios";
import * as authService from "./services/auth";
import * as categoryService from "./services/categories";
import * as productService from "./services/products";
import * as saleService from "./services/sales";
import * as settingsService from "./services/settings";
import * as subCategoryService from "./services/subcategories";
import { SESSION_COOKIE } from "./session-cookie";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

/** Result of a delete action: an error message to show, or nothing on success. */
export type ActionResult = { error?: string } | void;

/* ---------- Auth ---------- */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const { m } = await getI18n();
  if (!email || !password) return { error: m.actions.loginRequired };

  let session: authService.LoginResponse;
  try {
    session = (await authService.login({ email, password })).data;
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message || m.actions.loginFailed };
    throw err;
  }

  (await cookies()).set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    // HTTPS-only in production; set COOKIE_SECURE=false to log in over plain http (e.g. Docker on a LAN).
    secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === "true" : process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: session.expiresIn ?? 60 * 60 * 8,
  });
  redirect("/");
}

/* ---------- Products ---------- */

function formToProduct(formData: FormData) {
  const raw: Record<string, unknown> = {};
  for (const key of ["name", "description", "category", "subCategory", "price", "oldPrice", "costPrice", "barcode", "stock", "rating", "reviews", "emoji", "color", "badge"]) {
    const value = String(formData.get(key) ?? "").trim();
    if (value !== "") raw[key] = value; // empty optional fields are left out
  }
  raw.isActive = formData.get("isActive") === "on";
  return productInputSchema.safeParse(raw);
}

function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

async function saveProduct(save: (payload: ProductInput) => Promise<unknown>, formData: FormData): Promise<FormState> {
  const parsed = formToProduct(formData);
  if (!parsed.success) {
    const { m } = await getI18n();
    return { error: m.actions.fixFields, fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  try {
    await save(parsed.data);
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message, fieldErrors: err.issues ? toFieldErrors(err.issues) : undefined };
    }
    throw err;
  }
  revalidatePath("/", "layout");
  redirect("/products");
}

export async function createProduct(_prev: FormState, formData: FormData) {
  return saveProduct(productService.createProduct, formData);
}

export async function updateProduct(id: string, _prev: FormState, formData: FormData) {
  return saveProduct((payload) => productService.updateProduct(id, payload), formData);
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  return runMutation(() => productService.deleteProduct(id));
}

async function runMutation(remove: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await remove();
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    throw err; // includes the redirect to /logout on 401
  }
  revalidatePath("/", "layout");
}

/* ---------- Categories & sub-categories (multipart, with an optional image) ---------- */

type ImageSchema = typeof categoryInputSchema | typeof subCategoryInputSchema | typeof settingsInputSchema;

/**
 * Validates the form, then sends it to the API as multipart form data:
 * the schema's fields, plus `image` (when a file was chosen) or `removeImage`.
 */
async function saveWithImage(
  schema: ImageSchema,
  save: (payload: FormData) => Promise<unknown>,
  formData: FormData,
  redirectTo: string,
): Promise<FormState> {
  const raw: Record<string, unknown> = {};
  for (const key of Object.keys(schema.shape)) {
    const value = String(formData.get(key) ?? "").trim();
    if (value !== "") raw[key] = value;
  }
  raw.isActive = formData.get("isActive") === "on";
  const parsed = schema.safeParse(raw);
  const { m } = await getI18n();

  const fieldErrors = parsed.success ? {} : toFieldErrors(parsed.error.issues);
  const image = formData.get("image");
  const file = image instanceof File && image.size > 0 ? image : null;
  if (file && !(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    fieldErrors.image = m.actions.imageType;
  } else if (file && file.size > IMAGE_MAX_BYTES) {
    fieldErrors.image = fmt(m.actions.imageSize, { mb: IMAGE_MAX_BYTES / 1024 / 1024 });
  }
  if (!parsed.success || Object.keys(fieldErrors).length > 0) {
    return { error: m.actions.fixFields, fieldErrors };
  }

  const payload = new FormData();
  for (const [key, value] of Object.entries(parsed.data)) payload.append(key, String(value));
  if (file) payload.append("image", file, file.name);
  else if (formData.get("removeImage") === "on") payload.append("removeImage", "true");

  try {
    await save(payload);
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message, fieldErrors: err.issues ? toFieldErrors(err.issues) : undefined };
    }
    throw err;
  }
  revalidatePath("/", "layout");
  redirect(redirectTo);
}

export async function createCategory(_prev: FormState, formData: FormData) {
  return saveWithImage(categoryInputSchema, categoryService.createCategory, formData, "/categories");
}

export async function updateCategory(id: string, _prev: FormState, formData: FormData) {
  return saveWithImage(categoryInputSchema, (p) => categoryService.updateCategory(id, p), formData, "/categories");
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  return runMutation(() => categoryService.deleteCategory(id));
}

export async function createSubCategory(_prev: FormState, formData: FormData) {
  return saveWithImage(subCategoryInputSchema, subCategoryService.createSubCategory, formData, "/subcategories");
}

export async function updateSubCategory(id: string, _prev: FormState, formData: FormData) {
  return saveWithImage(subCategoryInputSchema, (p) => subCategoryService.updateSubCategory(id, p), formData, "/subcategories");
}

export async function deleteSubCategory(id: string): Promise<ActionResult> {
  return runMutation(() => subCategoryService.deleteSubCategory(id));
}

/* ---------- Active / inactive switches ---------- */

export async function setProductStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => productService.setProductStatus(id, isActive));
}

export async function setCategoryStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => categoryService.setCategoryStatus(id, isActive));
}

export async function setSubCategoryStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => subCategoryService.setSubCategoryStatus(id, isActive));
}

/* ---------- Store settings ---------- */

export async function saveSettings(_prev: FormState, formData: FormData) {
  const save = async (payload: FormData) => {
    await settingsService.updateSettings(payload);
    await settingsService.refreshStorefront(); // new name / logo on the website at once
  };
  return saveWithImage(settingsInputSchema, save, formData, "/settings?saved=1");
}

/* ---------- Billing desk ---------- */

export type SaleResult = { error?: string; issues?: { path: (string | number)[]; message: string }[] };

/** Completes a sale. On success, opens its bill; otherwise returns what went wrong (e.g. stock ran out). */
export async function createSale(input: SaleInput): Promise<SaleResult> {
  const parsed = saleInputSchema.safeParse(input);
  if (!parsed.success) {
    const { m } = await getI18n();
    return { error: parsed.error.issues[0]?.message ?? m.actions.invalidSale, issues: parsed.error.issues as SaleResult["issues"] };
  }

  let saleId: string;
  try {
    saleId = (await saleService.createSale(parsed.data)).data.id;
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message, issues: err.issues };
    throw err;
  }
  revalidatePath("/", "layout");
  redirect(`/sales/${saleId}?new=1`);
}
