import { z } from "zod";

/** A MongoDB ObjectId as a 24-character hex string. */
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

/** Largest page size the API accepts. */
export const MAX_PAGE_SIZE = 100;

export const BADGES = ["Sale", "New"] as const;

/**
 * Card background colours an admin can choose from. Kept as full class names
 * so Tailwind (which scans this package via @source) generates them.
 */
export const PRODUCT_COLORS = [
  "bg-gray-50",
  "bg-indigo-50",
  "bg-sky-50",
  "bg-pink-50",
  "bg-emerald-50",
  "bg-orange-50",
  "bg-amber-50",
  "bg-violet-50",
  "bg-teal-50",
  "bg-rose-50",
] as const;

/** Validation for creating / updating a product (used by the API and the admin form). */
export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  description: z.string().trim().max(2000).optional().default(""),
  /** Category id. */
  category: z.string({ error: "Choose a category" }).regex(/^[a-f\d]{24}$/i, "Choose a category"),
  /** Sub-category id (optional); must belong to `category`. */
  subCategory: objectIdSchema.optional(),
  price: z.coerce.number().positive("Price must be greater than 0"),
  oldPrice: z.coerce.number().positive().optional(),
  /** What the shop paid the wholesaler per unit (optional). Admin-only: never sent to the storefront. */
  costPrice: z.coerce.number().min(0, "Purchase price cannot be negative").optional(),
  /** Barcode printed on / scanned from the product (EAN-13, UPC, or any Code 128 text). Unique. */
  barcode: z
    .string()
    .trim()
    .min(4, "Barcode must be at least 4 characters")
    .max(48, "Barcode must be at most 48 characters")
    .regex(/^[A-Za-z0-9\-.]+$/, "Barcode may only contain letters, digits, '-' and '.'")
    .optional(),
  stock: z.coerce.number().int().min(0).default(0),
  rating: z.coerce.number().min(0).max(5).default(0),
  reviews: z.coerce.number().int().min(0).default(0),
  emoji: z.string().trim().min(1).max(8).default("📦"),
  color: z.enum(PRODUCT_COLORS).default("bg-gray-50"),
  /** Id of a colour from the Colours module (optional): the colour of the product itself. */
  productColor: objectIdSchema.optional(),
  badge: z.enum(BADGES).optional(),
  isActive: z.boolean().default(true),
});

export type ProductInput = z.infer<typeof productInputSchema>;

/** A category or sub-category as embedded in other API responses. */
export type CategoryRef = { id: string; name: string; slug: string; isActive?: boolean };

/** Body of the PATCH .../:id/status endpoints (products, categories, sub-categories). */
export const statusInputSchema = z.object({ isActive: z.boolean() });
export type StatusInput = z.infer<typeof statusInputSchema>;

/** A product as returned by the API, with its category and sub-category summarised. */
export type Product = Omit<ProductInput, "category" | "subCategory" | "productColor"> & {
  id: string;
  category: CategoryRef | null;
  subCategory?: CategoryRef | null;
  productColor?: ColorRef | null;
  /**
   * True when the product is shown in the store: the product, its category and its
   * sub-category (if any) are all active. `isActive` is the product's own switch.
   */
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
};

/* ---------- Categories & sub-categories ---------- */

/** Accepts a boolean, or "true"/"false"/"on" as sent in multipart form data. */
const formBoolean = z.preprocess(
  (v) => (v === "true" || v === "on" ? true : v === "false" ? false : v),
  z.boolean(),
);

/** Validation for creating / updating a category. The image is sent as a separate file field. */
export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  description: z.string().trim().max(1000).optional().default(""),
  isActive: formBoolean.default(true),
});
export type CategoryInput = z.infer<typeof categoryInputSchema>;

/** Validation for creating / updating a sub-category. */
export const subCategoryInputSchema = categoryInputSchema.extend({
  category: z.string({ error: "Choose a parent category" }).regex(/^[a-f\d]{24}$/i, "Choose a parent category"),
});
export type SubCategoryInput = z.infer<typeof subCategoryInputSchema>;

/* ---------- Colours ---------- */

/** "ff0000", "#F00" or " #ff0000 " -> "#FF0000". Anything else is returned trimmed, to fail validation. */
export function normalizeColorCode(value: string): string {
  const hex = value.trim().replace(/^#/, "");
  if (/^[a-f\d]{3}$/i.test(hex)) return `#${[...hex].map((c) => c + c).join("")}`.toUpperCase();
  return /^[a-f\d]{6}$/i.test(hex) ? `#${hex.toUpperCase()}` : value.trim();
}

/** The group a colour belongs to, e.g. "Matte". Each type has its own Excel file. */
export const colorTypeSchema = z
  .string({ error: "Type is required" })
  .trim()
  .min(2, "Type must be at least 2 characters")
  .max(40, "Type must be at most 40 characters");

/** Validation for creating / updating a colour. `title` is unique within its type; codes may repeat, as on paint charts. */
export const colorInputSchema = z.object({
  title: z.string({ error: "Title is required" }).trim().min(2, "Title must be at least 2 characters").max(80, "Title must be at most 80 characters"),
  type: colorTypeSchema,
  /** Optional family within the type, e.g. "Lime & Olive". */
  group: z.string().trim().max(60, "Colour group must be at most 60 characters").default(""),
  /** Ids of the product categories it is offered for, including all their sub-categories. */
  categories: z.array(objectIdSchema).default([]),
  /** Ids of single sub-categories it is offered for. With no category and no sub-category it is offered everywhere. */
  subCategories: z.array(objectIdSchema).default([]),
  code: z
    .string({ error: "Colour code is required" })
    .transform(normalizeColorCode)
    .pipe(z.string().regex(/^#[A-F\d]{6}$/, "Enter a hex colour code, e.g. #FF5733")),
  isActive: z.boolean().default(true),
});
export type ColorInput = z.infer<typeof colorInputSchema>;

export const COLOR_IMPORT_MAX_ROWS = 5000;

/** One imported row. Without `isActive` / `group`, an existing colour keeps its own and a new one is active, without a group. */
export const colorImportRowSchema = colorInputSchema
  .omit({ type: true, isActive: true, group: true, categories: true, subCategories: true })
  .extend({ isActive: z.boolean().optional(), group: colorInputSchema.shape.group.unwrap().optional() });

/** Body of POST /api/colors/import: colours of a single type, matched to existing ones by title. */
export const colorImportSchema = z.object({
  type: colorTypeSchema,
  /** Product category to put every colour of the file in (added to the ones a colour already has). */
  category: objectIdSchema.optional(),
  /** Puts the colours in this sub-category only, instead of the whole category. */
  subCategory: objectIdSchema.optional(),
  colors: z
    .array(colorImportRowSchema)
    .min(1, "The file has no colours")
    .max(COLOR_IMPORT_MAX_ROWS, `At most ${COLOR_IMPORT_MAX_ROWS} colours can be imported at once`)
    .superRefine((colors, ctx) => {
      // The same row twice is harmless; one name with two codes is a mistake in the file.
      const codes = new Map<string, string>();
      colors.forEach(({ title, code }, i) => {
        const key = title.toLowerCase();
        const earlier = codes.get(key);
        if (earlier && earlier !== code) {
          ctx.addIssue({ code: "custom", path: [i, "title"], message: `"${title}" is repeated with another code (${earlier})` });
        }
        codes.set(key, earlier ?? code);
      });
    }),
});
export type ColorImport = z.infer<typeof colorImportSchema>;
export type ColorImportResult = { type: string; created: number; updated: number };

/** Filters of the colour list. Strict: a misspelt filter must fail, not match every colour. */
export const colorFilterSchema = z.strictObject({
  type: z.string().optional(),
  category: z.string().optional(),
  subCategory: z.string().optional(),
  q: z.string().optional(),
  status: z.string().optional(),
});
export type ColorFilter = z.infer<typeof colorFilterSchema>;

/** Body of POST /api/colors/bulk-delete: the given colours, or every colour matching the filters. */
export const colorBulkDeleteSchema = z.union([
  z.strictObject({ ids: z.array(objectIdSchema).min(1).max(MAX_PAGE_SIZE) }),
  z.strictObject({ all: z.literal(true), filter: colorFilterSchema }),
]);
export type ColorBulkDelete = z.infer<typeof colorBulkDeleteSchema>;

/** A colour as embedded in products. */
export type ColorRef = { id: string; title: string; type: string; code: string };

/** A colour as returned by the API. */
export type ColorItem = Omit<ColorInput, "categories" | "subCategories"> & {
  id: string;
  categories: CategoryRef[];
  subCategories: (CategoryRef & { category: CategoryRef | null })[];
  /** Number of products using this colour (included in list responses). */
  productCount?: number;
  createdAt: string;
  updatedAt: string;
};

/** True when a colour is offered for products of this category / sub-category. */
export function isColorOfferedFor(color: ColorItem, categoryId: string, subCategoryId: string): boolean {
  if (color.categories.length === 0 && color.subCategories.length === 0) return true;
  return color.categories.some((c) => c.id === categoryId) || color.subCategories.some((s) => s.id === subCategoryId);
}

/** A colour type and how many colours it has (in the requested category / sub-category, if any). */
export type ColorTypeSummary = { type: string; count: number };

/** Image upload rules shared by the API and the admin form. */
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

/** A category as returned by the API. `image` is a path on the API server, e.g. "/uploads/categories/x.png". */
export type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  isActive: boolean;
  /** Number of sub-categories (included in list responses). */
  subCategoryCount?: number;
  /** Number of products in this category (included in list responses). */
  productCount?: number;
  createdAt: string;
  updatedAt: string;
};

/** A sub-category as returned by the API, with its parent category summarised. */
export type SubCategoryItem = Omit<CategoryItem, "subCategoryCount"> & {
  category: CategoryRef | null;
};

/* ---------- Barcodes ---------- */

/** EAN-13 / UPC check digit for the given digits (without the check digit). */
export function eanCheckDigit(digits: string): number {
  const sum = [...digits].reverse().reduce((acc, d, i) => acc + Number(d) * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10;
}

/** True when `code` is a 13-digit EAN with a correct check digit. */
export function isValidEan13(code: string): boolean {
  return /^\d{13}$/.test(code) && eanCheckDigit(code.slice(0, 12)) === Number(code[12]);
}

/**
 * Generates a random EAN-13 for products without a manufacturer barcode. Uses the "200"–"299"
 * prefix range, which GS1 reserves for in-store use, so it never clashes with real product codes.
 */
export function generateEan13(): string {
  let body = "2" + String(Math.floor(Math.random() * 10));
  for (let i = 0; i < 10; i++) body += String(Math.floor(Math.random() * 10));
  return body + eanCheckDigit(body);
}

/* ---------- Store settings (brand, address, GST) ---------- */

/** GSTIN: 2-digit state code, PAN (5 letters, 4 digits, 1 letter), entity number, "Z", checksum. */
export const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Validation for the store settings form. The logo is sent as a separate file field. */
export const settingsInputSchema = z.object({
  storeName: z.string().trim().min(2, "Store name must be at least 2 characters").max(80),
  address: z.string().trim().max(300).optional().default(""),
  phone: z.string().trim().max(20).regex(/^[0-9+\-\s()]*$/, "Phone may only contain digits, spaces, +, - and ()").optional().default(""),
  email: z.union([z.literal(""), z.email("Enter a valid email")]).optional().default(""),
  gstNumber: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => v === "" || GSTIN_PATTERN.test(v), "Enter a valid 15-character GSTIN, e.g. 27ABCDE1234F1Z5")
    .optional()
    .default(""),
  /** GST % included in selling prices; shown as CGST + SGST on bills. 0 hides the tax lines. */
  taxRate: z.coerce.number().min(0).max(28, "GST rate cannot be more than 28%").default(0),
  /** Printed at the bottom of every bill. */
  billFooter: z.string().trim().max(200).optional().default("Thank you for shopping with us!"),
});
export type SettingsInput = z.infer<typeof settingsInputSchema>;

/** Store settings as returned by the API. `logo` is a path on the API server. */
export type StoreSettings = SettingsInput & { logo?: string; updatedAt?: string };

/* ---------- Sales (billing desk) ---------- */

export const PAYMENT_METHODS = ["Cash", "UPI", "Card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Body of POST /api/sales. Prices are taken from the database, never from the client. */
export const saleInputSchema = z.object({
  items: z
    .array(
      z.object({
        product: objectIdSchema,
        quantity: z.coerce.number().int("Quantity must be a whole number").min(1, "Quantity must be at least 1").max(10000),
      }),
    )
    .min(1, "Add at least one product"),
  /** Flat discount in rupees off the bill. */
  discount: z.coerce.number().min(0, "Discount cannot be negative").default(0),
  paymentMethod: z.enum(PAYMENT_METHODS).default("Cash"),
  customerName: z.string().trim().max(80).optional().default(""),
  customerPhone: z.string().trim().max(20).optional().default(""),
});
export type SaleInput = z.infer<typeof saleInputSchema>;

export type SaleItem = {
  product: string | null;
  name: string;
  barcode?: string;
  /** Unit price at the time of sale. */
  price: number;
  quantity: number;
  lineTotal: number;
};

/** A saved bill. Money values are in rupees, rounded to paise. */
export type Sale = {
  id: string;
  billNumber: string;
  items: SaleItem[];
  /** Sum of line totals. */
  subtotal: number;
  discount: number;
  /** Amount paid: subtotal − discount (GST included). */
  total: number;
  taxRate: number;
  /** GST included in `total`. */
  taxAmount: number;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string;
  createdAt: string;
};

/** Rounds to paise. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** GST contained in a tax-inclusive amount, e.g. 118 at 18% -> 18. */
export function includedTax(amount: number, ratePercent: number): number {
  return ratePercent > 0 ? roundMoney(amount - amount / (1 + ratePercent / 100)) : 0;
}

/** Formats a number as Indian Rupees, e.g. 2999 -> "₹2,999". */
export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value);
}

/** Envelope used by every API response. */
export type ApiResponse<T = unknown> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  /** Present on list responses requested with ?page / ?limit. */
  meta?: PaginationMeta;
};

/** Page sizes offered in the admin. The API accepts any limit from 1 to MAX_PAGE_SIZE. */
export const PAGE_SIZES = [10, 20, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 10;

export type PaginationMeta = {
  page: number;
  limit: number;
  /** Matching items across all pages. */
  total: number;
  totalPages: number;
  /** Extra totals over all matching items, e.g. revenue for sales. */
  summary?: Record<string, number>;
};

/** A page of items plus its pagination details. */
export type Paginated<T> = { items: T[]; meta: PaginationMeta };
