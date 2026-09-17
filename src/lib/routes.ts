// The public routes of this site, in one list for the sitemap and its test.
// www is the canonical host until #126 settles it; src/design/sites.ts links
// the apex, which serves the same pages.
export const SITE_ORIGIN = "https://www.speechrelay.online";

export const ROUTES = [
  "/",
  "/pricing",
  "/privacy",
  "/terms",
  "/dpa",
  "/waitlist",
] as const;
