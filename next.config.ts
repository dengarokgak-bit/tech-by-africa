import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
    experimental: {
      // Exclude Deno edge functions from the build
      externalDir: "./.next/externals",
    },
  },
};

export default nextConfig;
