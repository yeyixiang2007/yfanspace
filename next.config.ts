import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: {
    resolveAlias: {
      "#site/content": ".velite",
    },
  },
  webpack: (config) => {
    config.resolve.alias["#site/content"] = path.resolve(".velite");
    return config;
  },
};

export default nextConfig;
