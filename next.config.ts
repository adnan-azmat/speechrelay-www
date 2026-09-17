import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Deployed playground builds link the API waitlist at this old path, so
      // it must keep working whatever value their environment holds (#118).
      { source: "/api-waitlist", destination: "/waitlist", permanent: true },
    ];
  },
};

export default nextConfig;
