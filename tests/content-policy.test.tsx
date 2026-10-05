import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import RootLayout, { metadata } from "@/app/layout";
import { textOf } from "./helpers/html";

const pageHtml = renderToStaticMarkup(
  <RootLayout>
    <Page />
  </RootLayout>,
);
// The rule applies to the text a visitor reads, so entities are decoded and
// tags stripped before checking — markup-level escaping (&#x27;) is not copy.
const siteCopy = [
  String(metadata.title ?? ""),
  String(metadata.description ?? ""),
  textOf(pageHtml),
].join("\n");

// AGENTS.md, "the content rule": this project never publishes an unmeasured
// number, and makes no performance, accuracy, latency, capacity, speed, price
// or comparison claim. These tests fail the build if site copy drifts; do not
// weaken them to make copy pass — fix the copy.
describe("content rule: no unmeasured numbers", () => {
  it("contains no digits anywhere in the rendered page or metadata", () => {
    expect(siteCopy).not.toMatch(/[0-9]/);
  });

  it("contains no performance, accuracy or comparison claim words", () => {
    const forbidden = [
      /real[-\s]?time/i,
      /\bfast(er|est)?\b/i,
      /\binstant/i,
      /accura/i,
      /latenc/i,
      /guarantee/i,
      /benchmark/i,
      /best[-\s]in[-\s]class/i,
      /world[-\s]class/i,
      /\bcheaper\b|\blowest\b/i,
    ];
    for (const pattern of forbidden) {
      expect(siteCopy, `matched forbidden pattern ${pattern}`).not.toMatch(
        pattern,
      );
    }
  });
});

describe("content rule: no third parties, no external network calls", () => {
  // The rule this guards is "no third parties, no external network calls" --
  // not "no absolute URLs". The shared header links the five SpeechRelay
  // surfaces together (#100), and those are our own origins, reached only when
  // a reader clicks. Assert the ORIGIN rather than pinning an exact link list,
  // which would go stale on every navigation change and invite someone to
  // paste the new list in rather than think about it.
  const SPEECHRELAY_ORIGIN = /^https:\/\/(?:[a-z]+\.)?speechrelay\.online$/;

  it("embeds no scripts, images or stylesheets, and links only to SpeechRelay surfaces", () => {
    // JSON-LD is inline structured data for crawlers, not a program: the
    // no-third-party rule forbids fetched scripts, not static markup. It is
    // removed before these checks so they keep their exact meaning; its
    // content is asserted separately in tests/structured-data.test.tsx (#156).
    const staticHtml = pageHtml.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
      "",
    );
    expect(staticHtml).not.toMatch(/<script/i);
    expect(staticHtml).not.toMatch(/<img/i);
    expect(staticHtml).not.toMatch(/<link/i);
    // The origin is the rule, so parse it out rather than matching the whole
    // string: the sign-in link added with the header's account state (#185) is
    // the first of ours to carry a path, and a pattern anchored at the end of
    // the URL would have rejected it while still passing any bare third-party
    // origin. This is stricter about what matters and quiet about what does not.
    for (const url of staticHtml.match(/https?:\/\/[^"'<\s]+/g) ?? []) {
      expect(new URL(url).origin, `page references ${url}`).toMatch(
        SPEECHRELAY_ORIGIN,
      );
    }
  });

  // The one allowed exception is cookieless page-view counting from this
  // origin (owner, 2026-10-04, #313), loaded by the shared site-analytics
  // module. Any other module that adds a script, or any analytics package,
  // is a new third party and fails here.
  it("adds a script at runtime only through the same-origin analytics module", () => {
    const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(ts|tsx|mjs|js)$/.test(file))
      .map((file) => ({ file, text: readFileSync(join("src", file), "utf8") }));
    for (const { file, text } of sources) {
      // A package import, not one of this repository's own modules.
      expect(text, file).not.toMatch(/from\s+["'](?!@\/|\.)[^"']*analytic/);
      expect(text, file).not.toMatch(/next\/script/);
      if (file === join("design", "site-analytics.tsx")) continue;
      expect(text, file).not.toMatch(/createElement\(\s*["']script/);
    }
  });
});
