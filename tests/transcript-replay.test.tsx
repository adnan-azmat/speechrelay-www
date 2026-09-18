import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  RECORDED_TRANSCRIPT,
  RecordedTranscriptReplay,
} from "@/design/transcript-replay";
import { textOf } from "./helpers/html";

const css = readFileSync(
  new URL("../src/design/transcript-replay.module.css", import.meta.url),
  "utf8",
);

describe("recorded transcript replay", () => {
  it("keeps the complete exchange available without announcing animation", () => {
    const html = renderToStaticMarkup(<RecordedTranscriptReplay />);

    expect(html).toContain("Recorded example");
    for (const turn of RECORDED_TRANSCRIPT) {
      expect(html).toContain(turn.speaker);
      expect(html).toContain(turn.words.join(" "));
    }
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("aria-live");
  });

  it("keeps spaces between words in the animated visual layer", () => {
    const html = renderToStaticMarkup(<RecordedTranscriptReplay />);
    const stage = html.match(
      /<div class="[^"]*stage[^"]*"[^>]*>([\s\S]*?)<\/div><\/div><div class="[^"]*srOnly/,
    )?.[1];

    expect(stage).toBeDefined();
    const visibleText = textOf(stage ?? "").replace(/\s+/g, " ");
    for (const turn of RECORDED_TRANSCRIPT) {
      expect(visibleText).toContain(turn.words.join(" "));
    }
  });

  it("shows the full text and stops animation when motion is reduced", () => {
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).toMatch(/\.word\s*\{[\s\S]*?animation:\s*none;/);
    expect(css).toMatch(/opacity:\s*1;/);
  });
});
