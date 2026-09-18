import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { metadata as layout } from "@/app/layout";
import { SITE_ORIGIN } from "@/lib/routes";
import { APP_DIR, appRoutes } from "./helpers/app-routes";

// A link to any page should arrive in a chat as that page, not as a blank
// rectangle with a scraped title (#152). The check is per route, because one
// global card that says the same thing everywhere is the failure mode.

const pages = await Promise.all(
  appRoutes().map(async (route) => {
    const page = (await import(`${APP_DIR}${route.slice(1)}/page.tsx`)) as {
      metadata?: Metadata;
    };
    return { route, metadata: page.metadata ?? layout };
  }),
);

describe("share cards (#152)", () => {
  it("gives every route a card built from that page's own title", () => {
    expect(pages.length).toBeGreaterThan(1);
    for (const { route, metadata } of pages) {
      const og = metadata.openGraph;
      expect(og, route).toBeDefined();
      expect(og!.title, route).toBe(metadata.title);
      expect(og!.description, route).toBe(metadata.description);
      expect(metadata.twitter?.title, route).toBe(metadata.title);
      // Metadata["twitter"] is a union whose other arms have no card.
      const twitter = metadata.twitter as { card?: string };
      expect(twitter.card, route).toBe("summary_large_image");
    }
  });

  it("points og:url and the canonical link at that route on our own origin", () => {
    for (const { route, metadata } of pages) {
      const url = new URL(route, SITE_ORIGIN).href;
      expect(metadata.openGraph!.url, route).toBe(url);
      expect(metadata.alternates?.canonical, route).toBe(url);
    }
  });

  it("gives every route a card image on our own origin", () => {
    // Next's opengraph-image file convention decorates only the segment the
    // file sits in, so the home page had a card and every other route had
    // none. The image is named per page for that reason; this is the check
    // that caught it. metadataBase is what makes the emitted URL absolute.
    expect(String(layout.metadataBase)).toBe(`${SITE_ORIGIN}/`);
    for (const { route, metadata } of pages) {
      const images = metadata.openGraph!.images as { url: string }[];
      expect(images, route).toHaveLength(1);
      expect(new URL(images[0]!.url, SITE_ORIGIN).origin, route).toBe(
        SITE_ORIGIN,
      );
    }
  });
});
