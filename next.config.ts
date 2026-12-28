import type { NextConfig } from "next";

// Styles travel inside the page, so a weak connection can never show it unstyled.
const config: NextConfig = {
  experimental: { inlineCss: true },
  // Someone who opens a copied profile address without an account goes to sign up, then lands on that person.
  redirects: async () => [{
    source: "/people/:username([\\w.]+)",
    missing: [{ type: "cookie", key: "better-auth.session_token" }, { type: "cookie", key: "__Secure-better-auth.session_token" }],
    destination: "/join?add=:username",
    permanent: false,
  }],
};

export default config;
