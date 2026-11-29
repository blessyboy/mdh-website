import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Generate a portable site in ./out for Apache/LiteSpeed shared hosting.
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    // Static hosting has no Next.js image optimizer endpoint.
    unoptimized: true,
    localPatterns: [{ pathname: "/images/**", search: "" }],
    remotePatterns: [],
  },
};
export default nextConfig;


