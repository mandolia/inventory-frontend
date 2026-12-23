import { ImageResponse } from "next/og";
import { getStoreNameSafe, PWA_ICON_COLOR } from "@/lib/pwa";

const SIZES = [180, 192, 512];

/**
 * App icon as a PNG: the store name's first letter on an indigo tile, like the sidebar badge.
 * GET /app-icon?size=192|512|180  (&maskable=1 adds the safe-zone padding Android needs)
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const requested = Number(params.get("size"));
  const size = SIZES.includes(requested) ? requested : 192;
  const maskable = params.get("maskable") === "1";
  const letter = ((await getStoreNameSafe()) ?? "S").trim().charAt(0).toUpperCase() || "S";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: PWA_ICON_COLOR,
          // Maskable icons get cropped to a circle/squircle: keep them full-bleed; others get rounded corners.
          borderRadius: maskable ? 0 : size * 0.22,
          color: "white",
          fontSize: size * (maskable ? 0.42 : 0.58),
          fontWeight: 700,
        }}
      >
        {letter}
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
