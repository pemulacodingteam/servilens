import type { NextConfig } from "next";

// Turnstile memuat skrip dan iframe dari Cloudflare. Skrip inline bawaan Next.js
// masih butuh 'unsafe-inline' karena nonce per permintaan memerlukan proxy.ts,
// dan dukungannya di OpenNext Cloudflare belum diuji. Selebihnya dikunci:
// tanpa eval, tanpa objek, tanpa base tag, form hanya ke situs sendiri.
// Hanya produksi: mode pengembangan butuh eval dan WebSocket untuk HMR.
const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${TURNSTILE_ORIGIN}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${TURNSTILE_ORIGIN}`,
  `frame-src ${TURNSTILE_ORIGIN}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }]
    : []),
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,
  // CSS Tailwind hanya sekitar 11 KB terkompresi. Disisipkan ke HTML supaya
  // tidak ada permintaan CSS yang memblokir render dan rantai HTML, CSS, font
  // jadi lebih pendek. Aman terhadap CSP karena style-src sudah 'unsafe-inline'.
  experimental: {
    inlineCss: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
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
