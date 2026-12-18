import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/portfolio", destination: "/", permanent: false },
      { source: "/case-studies/phyphyya", destination: "/case-studies/haphyliving", permanent: true },
    ];
  },
};

export default nextConfig;
