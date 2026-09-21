import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import { HOME_DESCRIPTION } from "@/lib/content";
import { SITE_ORIGIN } from "@/lib/routes";
import { textOf } from "./helpers/html";

type Node = {
  "@type": string;
  name: string;
  url: string;
  logo?: string;
  description?: string;
};

const html = renderToStaticMarkup(<Page />);
const scripts = [
  ...html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  ),
];
const raw = scripts[0]?.[1];
// The page text a visitor reads, with the JSON-LD removed: the strings in the
// structured data must already be somewhere in the visible copy, not only in
// the script itself.
const pageText = textOf(
  html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, ""),
);

function structuredData(): { "@context": string; "@graph": Node[] } {
  if (raw === undefined) throw new Error("home page emits no JSON-LD");
  return JSON.parse(raw) as { "@context": string; "@graph": Node[] };
}

describe("home page structured data (#156)", () => {
  it("emits exactly one JSON-LD script, and it parses", () => {
    expect(scripts, "JSON-LD script count").toHaveLength(1);
    const data = structuredData();
    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@graph"].map((node) => node["@type"])).toEqual([
      "Organization",
      "SoftwareApplication",
    ]);
  });

  it("uses only facts the page already publishes", () => {
    const [organization, application] = structuredData()["@graph"];
    if (!organization || !application) throw new Error("missing JSON-LD node");
    expect(pageText).toContain(organization.name);
    expect(pageText).toContain(application.name);
    expect(application.description).toBe(HOME_DESCRIPTION);
    expect(pageText).toContain(HOME_DESCRIPTION);
    expect(organization.url).toBe(SITE_ORIGIN);
    expect(application.url).toBe(SITE_ORIGIN);
  });

  it("points the logo at a committed, self-hosted asset", () => {
    const logo = structuredData()["@graph"][0]?.logo;
    if (!logo) throw new Error("organization has no logo");
    const { origin, pathname } = new URL(logo);
    expect(origin).toBe(SITE_ORIGIN);
    expect(existsSync(join("src/app", pathname.replace(/^\//, "")))).toBe(true);
  });

  it("claims nothing the page does not publish", () => {
    const json = raw ?? "";
    for (const forbidden of [
      "aggregateRating",
      "review",
      "ratingValue",
      "reviewCount",
      "offers",
      "price",
      "latency",
      "accuracy",
      "wordErrorRate",
      "throughput",
    ]) {
      expect(json, `contains ${forbidden}`).not.toContain(forbidden);
    }
    // Every URL is the JSON-LD context or this site's own origin.
    for (const url of json.match(/https?:\/\/[^"]+/g) ?? []) {
      if (url === "https://schema.org") continue;
      expect(new URL(url).origin, `references ${url}`).toBe(SITE_ORIGIN);
    }
  });
});
