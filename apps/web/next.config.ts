import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker builds (NEXT_STANDALONE=1) produce a self-contained server in .next/standalone.
  output: process.env.NEXT_STANDALONE === "1" ? "standalone" : undefined,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
