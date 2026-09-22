import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import RootLayout from "@/app/layout";
import { FEATURES } from "@/lib/content";
import { textOf } from "./helpers/html";

describe("landing page", () => {
  it("uses the shared header in the application layout", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <h1>Page</h1>
      </RootLayout>,
    );
    expect(html).toContain('aria-label="Site"');
    expect(html).toContain('href="#main"');
    expect(html).toContain('<main id="main">');
  });

  it("renders the job-led heading and what-it-does section", () => {
    const html = renderToStaticMarkup(<Page />);
    expect(html).toContain("Turn overlapping speech into a transcript.");
    expect(html).not.toContain("<h1>SpeechRelay</h1>");
    expect(html).toContain("What it does");
  });

  it("describes exactly the three decided capabilities, in order", () => {
    expect(FEATURES.map((feature) => feature.title)).toEqual([
      "Streaming transcription",
      "Multi-talker transcription",
      "Target-speaker transcription",
    ]);
  });

  it("renders every feature's title and body into the markup", () => {
    const html = renderToStaticMarkup(<Page />);
    const text = textOf(html);
    for (const feature of FEATURES) {
      expect(text).toContain(feature.title);
      expect(text).toContain(feature.body);
    }
    expect(html.match(/<li\b/g)?.length).toBe(FEATURES.length);
  });

  it("renders the authored conversation as a static accessible transcript", () => {
    const html = renderToStaticMarkup(<Page />);
    expect(html).toContain(
      'aria-label="Illustrative conversation with synthetic voices"',
    );
    expect(textOf(html).replace(/\s+/g, " ")).toContain("Where shall we meet?");
    expect(html).toContain("Join the API waitlist");
    expect(html).toContain('data-speaker="noor"');
    expect(html).not.toContain("aria-live");
  });
});
