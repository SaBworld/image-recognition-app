import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep server-side features for web deployment
  // For mobile, we'll use Capacitor to serve the app
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
