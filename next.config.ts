import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The admin media library lists files on disk; make sure Vercel ships them with that function.
  outputFileTracingIncludes: {
    "/api/admin/media": ["./public/media/**/*", "./public/uploads/**/*"],
  },
  images: {
    // project covers and uploaded logos may be SVG; serve them sandboxed
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
