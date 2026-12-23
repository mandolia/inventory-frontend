import { revalidateTag } from "next/cache";
import { SETTINGS_TAG } from "@/lib/settings";

/**
 * POST /api/revalidate — called by the admin after it saves the store settings, so the new
 * name and logo show at once. Needs the `x-revalidate-secret` header to match REVALIDATE_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  // expire: 0 — the next visitor gets the fresh settings, not a stale copy.
  revalidateTag(SETTINGS_TAG, { expire: 0 });
  return Response.json({ success: true, message: "Store settings refreshed" });
}
