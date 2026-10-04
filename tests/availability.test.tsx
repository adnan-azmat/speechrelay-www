import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page from "@/app/page";
import { AVAILABILITY, FEATURES, PLAYGROUND_CTA } from "@/lib/content";
import { textOf } from "./helpers/html";

// The homepage used to present target-speaker transcription beside streaming
// and multi-talker as if all three worked today. Only the free playground is
// usable, it signs the visitor in, runs with limited availability, and handles
// up to eight speakers per session, four at a time (HEAT4, #253). Pin the
// distinction so a copy edit cannot quietly drop it (#32).
const html = renderToStaticMarkup(<Page />);
const text = textOf(html);
const lower = text.toLowerCase();

const feature = (title: string) =>
  FEATURES.find((entry) => entry.title === title);

describe("home page availability", () => {
  it("makes the free playground the action available today", () => {
    expect(html).toContain(`href="${PLAYGROUND_CTA.href}"`);
    expect(text).toContain(PLAYGROUND_CTA.label);
    expect(lower).toContain("free playground");
  });

  it("states the sign-in, the language and limited availability before sending a visitor there", () => {
    expect(lower).toContain("sign-in");
    expect(lower).toContain("limited availability");
    // Speech in another language is not supported (#309); a visitor learns
    // that beside the action, not after spending a session.
    expect(PLAYGROUND_CTA.note).toContain("English speech only.");
    expect(text).toContain(PLAYGROUND_CTA.note);
  });

  it("promises no wait, queue or timeframe the playground cannot keep (#139)", () => {
    expect(lower).toContain("may be refused");
    expect(lower).not.toMatch(/\bwait\b|\bqueue|few minutes|shortly|\bsoon\b/);
  });

  it("marks target-speaker transcription as planned, not available", () => {
    expect(feature("Target-speaker transcription")?.availability).toBe(
      AVAILABILITY.planned,
    );
    expect(feature("Target-speaker transcription")?.availabilityNote).toMatch(
      /not open yet/i,
    );
  });

  it("states the playground speaker limit in words, not digits", () => {
    const note = feature("Multi-talker transcription")?.availabilityNote ?? "";
    expect(
      note.indexOf("up to eight speakers per session, four at a time"),
    ).toBeGreaterThanOrEqual(0);
    expect(lower).not.toMatch(/two speakers|\b2 speakers/);
  });

  it("marks every feature with an availability, so none reads as open", () => {
    for (const entry of FEATURES) {
      expect(entry.availability, entry.title).not.toBe("");
    }
  });

  it("uses the decided availability vocabulary", () => {
    expect(lower).toContain(AVAILABILITY.availableNow.toLowerCase());
    expect(lower).toContain(AVAILABILITY.requiresSignIn.toLowerCase());
    expect(lower).toContain(AVAILABILITY.planned.toLowerCase());
    expect(lower).toContain(AVAILABILITY.notOpenYet.toLowerCase());
  });

  it("offers the API waitlist", () => {
    expect(html).toContain('href="/waitlist"');
  });
});
