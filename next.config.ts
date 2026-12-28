import type { NextConfig } from "next";

/**
 * Default (Vercel web): server runtime so `/api/calendar-import` can return
 * `text/calendar` inline for iOS Safari / PWA one-shot import.
 *
 * Static / Capacitor Android: `STATIC_EXPORT=1 npm run build:static` sets
 * `output: "export"` after moving the API route aside. Offline Android uses
 * the local blob handoff and does not need the GET route.
 */
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const } : {}),
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
