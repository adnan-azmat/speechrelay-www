import { readFileSync } from "node:fs";
import cues from "@/design/transcript-cues.json";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CONVERSATION_TRANSCRIPT,
  RecordedTranscriptReplay,
} from "@/design/transcript-replay";
import { textOf } from "./helpers/html";

describe("authored conversation illustration", () => {
  it("renders named speakers and overlap once in document order", () => {
    const html = renderToStaticMarkup(<RecordedTranscriptReplay />);
    const text = textOf(html).replace(/\s+/g, " ");
    let previous = -1;
    for (const turn of CONVERSATION_TRANSCRIPT) {
      const position = text.indexOf(turn.text);
      expect(position).toBeGreaterThan(previous);
      expect(text.indexOf(turn.text, position + 1)).toBe(-1);
      expect(html).toContain(`data-turn="${turn.id}"`);
      previous = position;
    }
    expect(new Set(CONVERSATION_TRANSCRIPT.map((turn) => turn.id)).size).toBe(
      3,
    );
    expect(html.match(/data-speaker="mara"/g)).toHaveLength(1);
    expect(html.match(/data-speaker="jon"/g)).toHaveLength(1);
    expect(text).not.toMatch(/Together|Speech to text|Demo|Free playground:/);
    expect(text).toContain("Noor");
    expect(html).not.toMatch(/aria-live|Recorded example/);
    expect(html).toContain('data-playback="static"');
    for (const paragraph of html.matchAll(/<p\b[^>]*>(.*?)<\/p>/g)) {
      expect(paragraph[1]).not.toContain('aria-hidden="true"');
    }
  });

  it("keeps the playground illustration within its current speaker limit", () => {
    const html = renderToStaticMarkup(
      <RecordedTranscriptReplay variant="playground" />,
    );
    const text = textOf(html).replace(/\s+/g, " ");
    expect(
      new Set(
        [...html.matchAll(/data-speaker="([^"]+)"/g)].map((match) => match[1]),
      ),
    ).toEqual(new Set(["mara", "jon"]));
    expect(text).toContain("By the river, if the weather holds.");
    expect(text).not.toContain("Noor");
  });
});

describe("selected café audio", () => {
  it.each(["marketing", "playground"] as const)(
    "preloads %s silently with partial overlap",
    (variant) => {
      const html = renderToStaticMarkup(
        <RecordedTranscriptReplay variant={variant} />,
      );
      expect(html).toContain('preload="auto"');
      expect(html).toContain('muted=""');
      expect(html).not.toMatch(/autoPlay|autoplay|aria-live/);
      expect(html).toContain('aria-label="Turn sound on"');
      expect(html).toContain('aria-label="Replay example"');
      expect(cues[variant].turns.map((turn) => turn.words.length)).toEqual([
        4, 6, 7,
      ]);
      const [, jon, noor] = cues[variant].turns;
      expect(jon!.start).toBeLessThan(noor!.start);
      expect(jon!.end).toBeLessThan(noor!.end);
      expect(jon!.end - noor!.start).toBeGreaterThan(
        (jon!.end - jon!.start) / 2,
      );
      for (const turn of cues[variant].turns) {
        expect(turn.words).toEqual([...turn.words].sort((a, b) => a - b));
        expect(
          turn.words.every((time) => time >= turn.start && time < turn.end),
        ).toBe(true);
        expect(turn.end).toBeLessThan(cues[variant].duration);
      }
    },
  );
  it("ships a small local marketing clip", () => {
    const bytes = readFileSync("public/audio/conversation-cafe-marketing.mp3");
    expect(bytes.length).toBeGreaterThan(1000);
    expect(bytes.length).toBeLessThan(100000);
  });
});
