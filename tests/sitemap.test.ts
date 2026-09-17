import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { appRoutes } from "./helpers/app-routes";

describe("sitemap and robots.txt", () => {
  it("lists every page in the app, and only those, on the canonical host", () => {
    const urls = sitemap().map((entry) => new URL(entry.url));
    expect(
      urls.every((url) => url.origin === "https://www.speechrelay.online"),
    ).toBe(true);
    expect(urls.map((url) => url.pathname).sort()).toEqual(appRoutes());
  });

  it("allows crawling and names the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://www.speechrelay.online/sitemap.xml",
    });
  });
});
