"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  categoryInputSchema,
  colorImportSchema,
  colorInputSchema,
  colorTypeSchema,
  productGroupSchema,
  saleInputSchema,
  settingsInputSchema,
  sizeInputSchema,
  subCategoryInputSchema,
  type ColorBulkDelete,
  type ColorInput,
  type OrderStatus,
  type ProductGroupInput,
  type SaleInput,
  type SizeInput,
} from "@shopease/shared";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { ApiError } from "./axios";
import { COLOR_FILE_MAX_BYTES, parseColorWorkbook } from "./colorExcel";
import * as authService from "./services/auth";
import * as categoryService from "./services/categories";
import * as colorService from "./services/colors";
import * as customerService from "./services/customers";
import * as orderService from "./services/orders";
import * as productService from "./services/products";
import * as saleService from "./services/sales";
import * as settingsService from "./services/settings";
import * as sizeService from "./services/sizes";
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

/** Reads a JSON form field; anything unreadable fails the validation that follows. */
function jsonField(formData: FormData, key: string): unknown {
  try {
    return JSON.parse(String(formData.get(key) ?? ""));
  } catch {
    return undefined;
  }
}

function formToProduct(formData: FormData) {
  const raw: Record<string, unknown> = {};
  for (const key of ["name", "description", "category", "subCategory", "rating", "reviews", "emoji", "color", "badge"]) {
    const value = String(formData.get(key) ?? "").trim();
    if (value !== "") raw[key] = value; // empty optional fields are left out
  }
  return productGroupSchema.safeParse({ ...raw, commonImages: jsonField(formData, "commonImages"), variants: jsonField(formData, "variants"), removed: jsonField(formData, "removed") });
}

/** Like toFieldErrors, but keyed by the whole path, e.g. "variants.0.price". */
function toPathErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const { path, message } of issues) errors[path.join(".") || "form"] ??= message;
  return errors;
}

function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

/** What is wrong with an uploaded picture, or null. */
async function imageProblem(file: File) {
  const { m } = await getI18n();
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) return m.actions.imageType;
  if (file.size > IMAGE_MAX_BYTES) return fmt(m.actions.imageSize, { mb: IMAGE_MAX_BYTES / 1024 / 1024 });
  return null;
}

/** Stores one product picture and returns its path; it is linked to the product when the form is saved. */
export async function uploadProductImage(formData: FormData): Promise<{ path?: string; error?: string }> {
  const file = formData.get("image");
  if (!(file instanceof File)) return { error: (await getI18n()).m.actions.imageType };
  const problem = await imageProblem(file);
  if (problem) return { error: problem };
  const payload = new FormData();
  payload.append("image", file, file.name);
  try {
    return { path: (await productService.uploadImage(payload)).data.path };
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    throw err;
  }
}

async function saveProduct(save: (payload: ProductGroupInput) => Promise<unknown>, formData: FormData): Promise<FormState> {
  const parsed = formToProduct(formData);
  if (!parsed.success) {
    const { m } = await getI18n();
    return { error: m.actions.fixFields, fieldErrors: toPathErrors(parsed.error.issues) };
  }
  try {
    await save(parsed.data);
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message, fieldErrors: err.issues ? toPathErrors(err.issues) : undefined };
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
  const problem = file && (await imageProblem(file));
  if (problem) fieldErrors.image = problem;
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

/* ---------- Colours ---------- */

async function saveColor(save: (payload: ColorInput) => Promise<unknown>, formData: FormData): Promise<FormState> {
  const parsed = colorInputSchema.safeParse({
    title: formData.get("title"),
    type: formData.get("type"),
    code: formData.get("code"),
    group: formData.get("group") ?? "",
    categories: formData.getAll("categories"),
    subCategories: formData.getAll("subCategories"),
    isActive: formData.get("isActive") === "on",
  });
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
  redirect("/colors");
}

export async function createColor(_prev: FormState, formData: FormData) {
  return saveColor(colorService.createColor, formData);
}

export async function updateColor(id: string, _prev: FormState, formData: FormData) {
  return saveColor((payload) => colorService.updateColor(id, payload), formData);
}

export async function deleteColor(id: string): Promise<ActionResult> {
  return runMutation(() => colorService.deleteColor(id));
}

export async function deleteColors(target: ColorBulkDelete): Promise<ActionResult> {
  return runMutation(() => colorService.deleteColors(target));
}

/** Outcome of an Excel import: a summary, or everything wrong with the file. */
export type ImportResult = { success?: string; errors?: string[] };

const MAX_IMPORT_ERRORS = 10;

/** Imports the Excel file of one colour type, into a product category or sub-category if one is given. Nothing is saved unless every row is valid. */
export async function importColors(formData: FormData): Promise<ImportResult> {
  const { m } = await getI18n();
  const t = m.colors;
  const type = colorTypeSchema.safeParse(formData.get("type"));
  if (!type.success) return { errors: [type.error.issues[0].message] };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { errors: [t.fileMissing] };
  if (!file.name.toLowerCase().endsWith(".xlsx")) return { errors: [t.fileType] };
  if (file.size > COLOR_FILE_MAX_BYTES) return { errors: [fmt(t.fileSize, { mb: COLOR_FILE_MAX_BYTES / 1024 / 1024 })] };

  const sheet = await parseColorWorkbook(await file.arrayBuffer());
  if (!sheet.ok) {
    if (sheet.reason === "columns") return { errors: [fmt(t.fileColumns, { columns: sheet.missing })] };
    if (sheet.reason === "active") return { errors: [fmt(t.fileActive, { row: sheet.row })] };
    return { errors: [t.fileUnreadable] };
  }

  // Catches choosing the file of another type by mistake.
  const wrong = sheet.rows.find((r) => r.type && r.type.toLowerCase() !== type.data.toLowerCase());
  if (wrong) return { errors: [fmt(t.fileWrongType, { row: wrong.row, found: wrong.type, expected: type.data })] };

  const parsed = colorImportSchema.safeParse({
    type: type.data,
    category: formData.get("category") || undefined,
    subCategory: formData.get("subCategory") || undefined,
    colors: sheet.rows.map(({ title, code, group, isActive }) => ({ title, code, group, isActive })),
  });
  if (!parsed.success) {
    const errors = parsed.error.issues.map(({ path, message }) => {
      const row = typeof path[1] === "number" ? sheet.rows[path[1]].row : undefined;
      return row ? fmt(t.rowError, { row, message }) : message;
    });
    const more = errors.length - MAX_IMPORT_ERRORS;
    return { errors: more > 0 ? [...errors.slice(0, MAX_IMPORT_ERRORS), fmt(t.moreErrors, { count: more })] : errors };
  }

  try {
    const { data } = await colorService.importColors(parsed.data);
    revalidatePath("/", "layout");
    return { success: fmt(t.imported, data) };
  } catch (err) {
    if (err instanceof ApiError) return { errors: [err.message] };
    throw err;
  }
}

/* ---------- Sizes ---------- */

async function saveSize(save: (payload: SizeInput) => Promise<unknown>, formData: FormData): Promise<FormState> {
  const parsed = sizeInputSchema.safeParse({ name: formData.get("name"), isActive: formData.get("isActive") === "on" });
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
  redirect("/sizes");
}

export async function createSize(_prev: FormState, formData: FormData) {
  return saveSize(sizeService.createSize, formData);
}

export async function updateSize(id: string, _prev: FormState, formData: FormData) {
  return saveSize((payload) => sizeService.updateSize(id, payload), formData);
}

export async function deleteSize(id: string): Promise<ActionResult> {
  return runMutation(() => sizeService.deleteSize(id));
}

/* ---------- Active / inactive switches ---------- */

export async function setProductStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => productService.setProductStatus(id, isActive));
}

export async function setCategoryStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => categoryService.setCategoryStatus(id, isActive));
}

export async function setColorStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => colorService.setColorStatus(id, isActive));
}

export async function setSizeStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => sizeService.setSizeStatus(id, isActive));
}

export async function setSubCategoryStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => subCategoryService.setSubCategoryStatus(id, isActive));
}

/* ---------- Online orders & customers ---------- */

export async function setOrderStatus(id: string, status: OrderStatus): Promise<ActionResult> {
  return runMutation(() => orderService.setOrderStatus(id, status));
}

/** Allows or blocks the customer's login. */
export async function setCustomerStatus(id: string, isActive: boolean): Promise<ActionResult> {
  return runMutation(() => customerService.setCustomerStatus(id, isActive));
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
