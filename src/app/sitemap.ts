import type { MetadataRoute } from "next";
import { ROUTES, SITE_ORIGIN } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({ url: new URL(route, SITE_ORIGIN).href }));
}
