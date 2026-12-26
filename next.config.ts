import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static-export friendly for Vercel + future Capacitor packaging
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
