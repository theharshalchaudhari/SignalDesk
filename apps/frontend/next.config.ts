import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@signaldesk/auth-web",
    "@signaldesk/course-catalog",
    "@signaldesk/theme",
  ],
};

export default nextConfig;
