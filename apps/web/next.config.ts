import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@argus/sdk"],
  experimental: {
    typedRoutes: true,
  },
};

export default config;
