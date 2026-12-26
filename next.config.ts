import type { NextConfig } from "next";

/** In development, Next.js itself needs `eval` and a WebSocket to reload the page. */
const isDev = process.env.NODE_ENV === "development";

/**
 * What a browser may do with our pages: load things from this site only, and never show them inside
 * another site. Inline scripts stay allowed because Next.js starts its pages with them. Forbidding them
 * needs a new secret number in every page, and then no page can be prepared in advance.
 */
const CONTENT_POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = {
  "Content-Security-Policy": CONTENT_POLICY,
  "X-Frame-Options": "DENY", // The same as frame-ancestors, for old browsers.
  "X-Content-Type-Options": "nosniff",
  // Our addresses contain ids of parcels and chats. No other site needs to know them.
  "Referrer-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
};

const nextConfig: NextConfig = {
  headers: async () => [
    { source: "/:path*", headers: Object.entries(SECURITY_HEADERS).map(([key, value]) => ({ key, value })) },
  ],
  // Stops Next.js from writing AGENTS.md and CLAUDE.md into the repository, and from interrupting
  // a build with upgrade reminders.
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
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
