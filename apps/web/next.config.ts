import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ["@bazta/types"],
  // Cache profiles for the catalogue loaders (lib/bazta/index.ts).
  cacheLife: {
    // Products, prices and stock: refreshed at most every 5 minutes.
    catalog: { stale: 60, revalidate: 300, expire: 60 * 60 * 24 },
    // Categories change rarely.
    reference: { stale: 300, revalidate: 3600, expire: 60 * 60 * 24 * 7 },
  },
  experimental: {
    inlineCss: true,
    // The browser keeps a visited page for 30s (request-time pages such as
    // the cart) or 60s (prerendered catalogue pages), so going back and forth
    // reuses it instead of fetching again. 60s matches the catalog profile's
    // stale time, so a page is not kept for longer than its data.
    staleTimes: { dynamic: 30, static: 60 },
  },
  images: {
    // Load product photos straight from their host: it refuses requests from our server.
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "bazta.com",
        pathname: "/media/catalog/product/**",
      },
    ],
  },
};

export default nextConfig;
