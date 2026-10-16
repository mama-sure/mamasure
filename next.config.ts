import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },

  // Diagnostic test: limit parallel build workers.
  experimental: {
    cpus: 1,
  },
};

export default nextConfig;