import type { Metadata } from "next";
import { socialMetadata } from "@/design/social";
import { DESCRIPTIONS } from "@/lib/descriptions";
import { pageTitle, SITE_TITLE } from "@/lib/page-title";
import { ROUTES, SITE_ORIGIN } from "@/lib/routes";

type Route = (typeof ROUTES)[number];

/**
 * One page's whole metadata: the title and description it already had, plus the
 * share card fields (#152). Pages call this instead of assembling the two
 * halves themselves, so a new page cannot ship with a title and no card.
 *
 * The home page passes no name and keeps the bare site title.
 */
export function pageMetadata(route: Route, name?: string): Metadata {
  const title = name ? pageTitle(name) : SITE_TITLE;
  const description = DESCRIPTIONS[route];
  return {
    title,
    description,
    ...socialMetadata({ origin: SITE_ORIGIN, path: route, title, description }),
  };
}
