import { HOME_DESCRIPTION } from "@/lib/content";
import { SITE_ORIGIN } from "@/lib/routes";

// The home page's structured data (#156).
//
// Every fact here is already visible copy: the name and the description are
// rendered by the hero, and the URLs point at this site's own origin and its
// self-hosted icon. It deliberately carries no rating, review, offer or
// performance property, none of which the site claims anywhere, and it does
// not describe target-speaker transcription, which the page marks as planned.
const GRAPH = [
  {
    "@type": "Organization",
    name: "SpeechRelay",
    url: SITE_ORIGIN,
    logo: new URL("/icon.svg", SITE_ORIGIN).href,
  },
  {
    "@type": "SoftwareApplication",
    name: "SpeechRelay",
    url: SITE_ORIGIN,
    description: HOME_DESCRIPTION,
  },
] as const;

export function homeJsonLd(): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": GRAPH });
}
