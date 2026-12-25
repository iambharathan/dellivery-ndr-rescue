import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
