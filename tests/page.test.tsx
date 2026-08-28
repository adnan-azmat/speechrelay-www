import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import { FEATURES } from "@/lib/content";
import { textOf } from "./helpers/html";

describe("landing page", () => {
  it("renders the product name, heading and what-it-does section", () => {
    const html = renderToStaticMarkup(<Page />);
    expect(html).toContain("SpeechRelay");
    expect(html).toContain("<h1>SpeechRelay</h1>");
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
    expect(html.split("<li>").length - 1).toBe(FEATURES.length);
  });
});
