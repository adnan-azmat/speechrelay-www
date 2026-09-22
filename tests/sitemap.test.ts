import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { metadata as previewMetadata } from "@/app/demo-preview/page";
import { appRoutes } from "./helpers/app-routes";

describe("sitemap and robots.txt", () => {
  it("lists indexable pages on the canonical host and excludes the noindex preview", () => {
    const urls = sitemap().map((entry) => new URL(entry.url));
    expect(
      urls.every((url) => url.origin === "https://www.speechrelay.online"),
    ).toBe(true);
    expect(urls.map((url) => url.pathname).sort()).toEqual(
      appRoutes().filter((route) => route !== "/demo-preview"),
    );
    expect(previewMetadata.robots).toEqual({ index: false, follow: false });
  });

  it("allows crawling and names the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://www.speechrelay.online/sitemap.xml",
    });
  });
});
