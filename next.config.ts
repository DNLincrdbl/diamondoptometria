import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // a régi oldalon nem volt külön oldaluk, de linkelve voltak
    return [{ source: "/hirlevel-feliratkozas", destination: "/kapcsolat", permanent: true }];
  },
};

export default nextConfig;
