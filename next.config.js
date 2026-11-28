const isDev = process.env.NODE_ENV !== "production";
// Set by Vercel at build time: "production", "preview" or "development".
const isVercelPreview = process.env.VERCEL_ENV === "preview";

/**
 * Sources the Vercel Toolbar / Comments need on Preview deployments, as listed
 * in https://vercel.com/docs/vercel-toolbar/managing-toolbar ("Using a Content
 * Security Policy"). Only added to preview builds; production stays strict.
 */
const vercelToolbar = isVercelPreview
  ? {
      script: " https://vercel.live",
      connect: " https://vercel.live wss://ws-us3.pusher.com",
      img: " https://vercel.live https://vercel.com",
      frame: "https://vercel.live",
      style: " https://vercel.live",
      font: " https://vercel.live https://assets.vercel.com",
    }
  : { script: "", connect: "", img: "", frame: "", style: "", font: "" };

/**
 * Content Security Policy.
 * - script-src 'unsafe-inline': the pages are statically generated, and
 *   Next.js inlines its bootstrap/flight-data scripts into that HTML, plus our
 *   JSON-LD blocks and the pre-paint direction script. A nonce-based policy
 *   would need a fresh nonce per request, which forces every page to render
 *   dynamically. Script *origins* are still restricted to this site.
 * - style-src 'unsafe-inline': React style props, next/font and the dialogs
 *   (SweetAlert2, lightbox) set inline styles.
 * - connect-src allows EmailJS, used by the contact form.
 * - Dev mode additionally needs 'unsafe-eval' and websockets for React's
 *   debugging tools and hot reload.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${vercelToolbar.script}`,
  `style-src 'self' 'unsafe-inline'${vercelToolbar.style}`,
  `img-src 'self' data: blob:${vercelToolbar.img}`,
  `font-src 'self'${vercelToolbar.font}`,
  `connect-src 'self' https://api.emailjs.com${isDev ? " ws:" : ""}${vercelToolbar.connect}`,
  `frame-src ${vercelToolbar.frame || "'none'"}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Denies powerful features the site never uses (an empty allowlist turns
  // each one off for this page and any embedded frames).
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  // Same value Vercel sends by default (2 years). Deliberately without
  // includeSubDomains/preload: those would bind every subdomain of the domain,
  // which is outside this project. Browsers ignore HSTS over plain HTTP.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // Next.js 16 only allows quality 75 by default; list every value used.
    qualities: [70, 75],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

module.exports = nextConfig;
