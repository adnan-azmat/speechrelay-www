import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CONVERSATION_TRANSCRIPT,
  RecordedTranscriptReplay,
} from "@/design/transcript-replay";
import { textOf } from "./helpers/html";

describe("authored conversation illustration", () => {
  it("renders returning speakers and overlap once in document order", () => {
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
      6,
    );
    expect(html.match(/data-speaker="mara"/g)).toHaveLength(2);
    expect(html.match(/data-speaker="jon"/g)).toHaveLength(3);
    expect(text).toContain("Speaking at the same time");
    expect(text).toContain("Noor");
    expect(text).toContain("The free playground supports two speakers.");
    expect(html).not.toMatch(/aria-live|Recorded example/);
    expect(html).toContain('data-playback="static"');
    for (const paragraph of html.matchAll(/<p[^>]*>(.*?)<\/p>/g)) {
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
    expect(text).toContain("Two works. I’ll send the invite.");
    expect(text).toContain("Illustrative conversation.");
    expect(text).not.toContain("Noor");
    expect(text).toContain("Conversation transcript");
  });
});
