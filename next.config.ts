import type { NextConfig } from "next";

if (process.env.NODE_ENV === "production" && (process.env.MOCK_MODE ?? "").trim() !== "") {
  throw new Error("MOCK_MODE must be empty in production.");
}

const nextConfig: NextConfig = {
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

