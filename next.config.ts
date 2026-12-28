import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server runtime required for /api/calendar-import (stateless text/calendar
  // handoff to iOS Safari / PWA). Static export would block that route.
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
