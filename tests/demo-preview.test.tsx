import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ConversationPreview } from "@/components/conversation-preview";
import cues from "@/lib/demo-cues.json";
import { textOf } from "./helpers/html";

describe("synthetic audio previews", () => {
  it.each(["clean", "cafe", "river"] as const)(
    "preloads %s silently and preserves accessible static text",
    (variant) => {
      const html = renderToStaticMarkup(
        <ConversationPreview variant={variant} />,
      );
      const text = textOf(html).replace(/\s+/g, " ");
      expect(text).toContain("Where shall we meet?");
      expect(text).toContain("The café?");
      expect(text).toContain("By the river.");
      expect(text).not.toMatch(/Speech to text|Demo|Free playground:/);
      expect(html).toContain('aria-label="Illustrative conversation"');
      expect(html).toContain('preload="auto"');
      expect(html).toContain('muted=""');
      expect(html).not.toMatch(/autoPlay|autoplay|aria-live/);
      expect(html).toContain('aria-label="Turn sound on"');
      expect(html).toContain('aria-label="Replay example"');
      const bytes = readFileSync(`public/audio/conversation-${variant}.mp3`);
      expect(bytes.length).toBeGreaterThan(1000);
      expect(bytes.length).toBeLessThan(100000);
      expect(cues[variant].turns.map((turn) => turn.words.length)).toEqual([
        4, 2, 3,
      ]);
      expect(cues[variant].turns[1]!.start).toBe(cues[variant].turns[2]!.start);
      for (const turn of cues[variant].turns) {
        expect(turn.words).toEqual([...turn.words].sort((a, b) => a - b));
        expect(
          turn.words.every((time) => time >= turn.start && time < turn.end),
        ).toBe(true);
        expect(turn.end).toBeLessThan(cues[variant].duration);
      }
    },
  );
});
