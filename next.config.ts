import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Para Docker: .next/standalone trae un server.js con solo lo necesario (clase 7, paso 2).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
