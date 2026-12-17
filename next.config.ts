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

// Alamat publik untuk pengalihan http ke https. Sama dengan aturan di
// src/lib/site-url.ts (konfigurasi ini tidak bisa mengimpor dari src).
const PUBLIC_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://servilens.pemulacodingteam.workers.dev"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,
  // Tidak membuka jenis kerangka kerja lewat header X-Powered-By.
  poweredByHeader: false,
  // CSS Tailwind hanya sekitar 11 KB terkompresi. Disisipkan ke HTML supaya
  // tidak ada permintaan CSS yang memblokir render dan rantai HTML, CSS, font
  // jadi lebih pendek. Aman terhadap CSP karena style-src sudah 'unsafe-inline'.
  experimental: {
    inlineCss: true,
  },
  // Permintaan yang tiba lewat http (Cloudflare mengirim X-Forwarded-Proto)
  // dialihkan permanen ke https. Di pengembangan lokal header itu tidak ada,
  // jadi localhost tidak terpengaruh.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "header", key: "x-forwarded-proto", value: "http" }],
        destination: `${PUBLIC_SITE_URL}/:path*`,
        permanent: true,
      },
    ];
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
