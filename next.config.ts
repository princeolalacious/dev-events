import type { NextConfig } from "next";

const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(
  /\/+$/,
  "",
);
const posthogAssetsHost = posthogHost?.replace(
  ".i.posthog.com",
  "-assets.i.posthog.com",
);

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  cacheComponents: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  ...(posthogHost && posthogAssetsHost
    ? {
        skipTrailingSlashRedirect: true,
        async rewrites() {
          return [
            {
              source: "/ingest/static/:path*",
              destination: `${posthogAssetsHost}/static/:path*`,
            },
            {
              source: "/ingest/array/:path*",
              destination: `${posthogAssetsHost}/array/:path*`,
            },
            { source: "/ingest/:path*", destination: `${posthogHost}/:path*` },
          ];
        },
      }
    : {}),
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
