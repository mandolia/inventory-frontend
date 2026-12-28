import type { NextRequest } from "next/server";
import { colorTypeSchema, objectIdSchema } from "@shopease/shared";
import { ApiError } from "@/lib/axios";
import { buildColorWorkbook } from "@/lib/colorExcel";
import { getAllColors } from "@/lib/services/colors";

/** GET /colors/export?type=Matte[&category=id&subCategory=id] — the Excel file of one colour type (blank when the type has no colours yet). */
export async function GET(request: NextRequest) {
  const parsed = colorTypeSchema.safeParse(request.nextUrl.searchParams.get("type") ?? "");
  if (!parsed.success) return new Response(parsed.error.issues[0].message, { status: 400 });

  const scope = {
    category: request.nextUrl.searchParams.get("category") || undefined,
    subCategory: request.nextUrl.searchParams.get("subCategory") || undefined,
  };
  if (Object.values(scope).some((id) => id && !objectIdSchema.safeParse(id).success)) {
    return new Response("Invalid category", { status: 400 });
  }

  let colors;
  try {
    colors = await getAllColors(parsed.data, scope);
  } catch (err) {
    if (err instanceof ApiError) return new Response(err.message, { status: err.statusCode || 502 });
    throw err; // includes the redirect to /logout on 401
  }
  const type = colors[0]?.type ?? parsed.data;
  const file = await buildColorWorkbook(colors);

  const asciiName = type.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "type";
  // RFC 5987: these four characters are left alone by encodeURIComponent but not allowed here.
  const fullName = encodeURIComponent(`colors-${type}.xlsx`).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(file as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="colors-${asciiName}.xlsx"; filename*=UTF-8''${fullName}`,
      "Cache-Control": "no-store",
    },
  });
}
