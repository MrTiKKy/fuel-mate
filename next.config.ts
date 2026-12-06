import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

/**
 * PWA via @ducanh2912/next-pwa (ADR 0005).
 * Disabled in development to avoid SW/HMR friction and the historical
 * Node 24 config-load hang risk during day-to-day `next dev`.
 * Production / `next build` (CI on Node 20) generates the service worker.
 */
const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  fallbacks: {
    document: "/offline",
  },
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default withPWA(nextConfig);
