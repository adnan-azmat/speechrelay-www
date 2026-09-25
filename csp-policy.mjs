// The strict policy every prerendered page enforces through the `<meta>` that
// `scripts/csp-hashes.mjs` writes after the build, with each page's inline
// script hashes appended to `script-src` (#228). `frame-ancestors` cannot live
// in a meta policy, so it stays in the response header in `next.config.ts`.
export const STRICT_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  // The waitlist form posts to the app's /api/waitlist (src/lib/waitlist.ts).
  "connect-src 'self' https://app.speechrelay.online",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
];
