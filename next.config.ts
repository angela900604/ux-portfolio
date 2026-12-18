import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/", destination: "/portfolio", permanent: false },
      { source: "/case-studies/phyphyya", destination: "/case-studies/haphyliving", permanent: true },
    ];
  },
};

export default nextConfig;
