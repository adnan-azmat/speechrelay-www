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
    expect(text).toContain("Together");
    expect(text).toContain("Noor");
    expect(text).toContain("Free playground: two speakers");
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
    expect(text).toContain("By the river.");
    expect(text).toContain("Demo");
    expect(text).not.toContain("Noor");
    expect(text).toContain("Speech to text");
  });
});
