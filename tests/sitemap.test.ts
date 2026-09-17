import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

// Every page.tsx under src/app, as a route path.
function appRoutes(): string[] {
  const app = fileURLToPath(new URL("../src/app/", import.meta.url));
  return readdirSync(app, { recursive: true, encoding: "utf8" })
    .filter((file) => file.replaceAll("\\", "/").endsWith("page.tsx"))
    .map(
      (file) => "/" + file.replaceAll("\\", "/").replace(/\/?page\.tsx$/, ""),
    )
    .sort();
}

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
