import type { NextConfig } from "next";

// The admin is fully dynamic (every page depends on the login cookie),
// so Cache Components is not enabled here.
const nextConfig: NextConfig = {
  // Docker builds (NEXT_STANDALONE=1) produce a self-contained server in .next/standalone.
  output: process.env.NEXT_STANDALONE === "1" ? "standalone" : undefined,
  experimental: {
    // Detects lost connection (OfflineBanner) and retries page loads / server actions once it is back.
    useOffline: true,
    serverActions: {
      // Category / sub-category images (max 2 MB, see IMAGE_MAX_BYTES) are sent through server actions.
      bodySizeLimit: "3mb",
    },
  },
  // The service worker must never be cached by the browser, or updates to it would be missed.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
