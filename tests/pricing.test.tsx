import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PricingPage from "@/app/pricing/page";
import { textOf } from "./helpers/html";

const pricingText = textOf(renderToStaticMarkup(<PricingPage />));

describe("pricing page", () => {
  it("states the planned price in USD per audio-hour", () => {
    expect(pricingText).toMatch(/planned API price/i);
    expect(pricingText).toContain("$0.90");
    expect(pricingText).toContain("USD");
    expect(pricingText).toContain("audio-hour");
  });

  it("bills for audio processed, not submitted", () => {
    expect(pricingText).toMatch(/billing is based on audio processed/i);
    expect(pricingText).toMatch(/not audio submitted/i);
  });

  it("uses the shared availability vocabulary for the playground and upgrade", () => {
    expect(pricingText).toMatch(/Available now/i);
    expect(pricingText).toMatch(/playground is free/i);
    expect(pricingText).toMatch(/2 speakers per recording/i);
    expect(pricingText).toMatch(/Planned/i);
    expect(pricingText).toMatch(/4-speaker sessions are coming/i);
    expect(pricingText).toMatch(/paid upgrade/i);
    expect(pricingText).toMatch(/Not open yet/i);
  });

  it("states that the API is not open and offers the waitlist", () => {
    expect(pricingText).toMatch(/API is not open yet/i);
    expect(pricingText).toMatch(/join the waitlist/i);
    expect(renderToStaticMarkup(<PricingPage />)).toContain('href="/waitlist"');
  });

  it("does not offer the API for use now", () => {
    expect(pricingText).not.toMatch(/for more speakers, use the API/i);
  });

  it("contains only the permitted numbers", () => {
    const numbers = new Set(pricingText.match(/\d+(?:\.\d+)?/g) ?? []);
    expect(numbers).toEqual(new Set(["0.90", "2", "4"]));
  });

  it("does not make a forbidden claim", () => {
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
      expect(pricingText, `matched forbidden pattern ${pattern}`).not.toMatch(
        pattern,
      );
    }
  });

  it("does not name a competitor", () => {
    expect(pricingText).not.toMatch(
      /deepgram|assembly|whisper|google|amazon|azure|openai/i,
    );
  });

  it("does not claim a certification", () => {
    expect(pricingText).not.toMatch(/\bSOC\b|\bISO 27001\b|\bHIPAA\b|\bPCI\b/i);
  });
});
