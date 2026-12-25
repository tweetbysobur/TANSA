import type { NextConfig } from "next";

// Styles travel inside the page, so a weak connection can never show it unstyled.
const config: NextConfig = { experimental: { inlineCss: true } };

export default config;
