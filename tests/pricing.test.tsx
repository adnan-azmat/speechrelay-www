import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PricingPage from "@/app/pricing/page";
import { PLAYGROUND_CTA } from "@/lib/content";
import chrome from "@/design/site-chrome.module.css";
import { PRICING } from "@/lib/pricing";
import { textOf } from "./helpers/html";

const html = renderToStaticMarkup(<PricingPage />);
const pricingText = textOf(html);

describe("pricing page", () => {
  it("renders every statement from the pricing document", () => {
    for (const block of PRICING.blocks) {
      expect(pricingText, block.text).toContain(block.text);
    }
  });

  it("states the planned price in USD per audio-hour", () => {
    expect(pricingText).toMatch(/planned API price/i);
    expect(pricingText).toContain("$0.90");
    expect(pricingText).toContain("USD");
    expect(pricingText).toContain("audio-hour");
  });

  it("keeps the caveat visible and beside the price", () => {
    const price = html.indexOf("Planned API price");
    const caveat = html.indexOf("Prices may change.");
    const definition = html.indexOf("The planned price covers");
    expect(price).toBeGreaterThanOrEqual(0);
    expect(caveat).toBeGreaterThan(price);
    expect(caveat).toBeLessThan(definition);
  });

  it("gives the price and the caveat different treatments", () => {
    const priceClass = html.match(
      /<p class="([^"]+)"[^>]*>Planned API price/,
    )?.[1];
    const caveatClass = html.match(
      /<p class="([^"]+)"[^>]*>Prices may change\./,
    )?.[1];
    expect(priceClass).toBeDefined();
    expect(caveatClass).toBeDefined();
    expect(priceClass).not.toBe(caveatClass);
  });

  it("puts the available playground before the separate future API offer", () => {
    const sections = [
      ...html.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/g),
    ].map((match) => match[1]);
    expect(sections).toHaveLength(2);
    expect(sections[0]).toContain(
      '<h2 id="pricing-available">Free playground</h2>',
    );
    expect(sections[0]).toContain("Available now");
    expect(sections[0]).not.toMatch(/0\.90|waitlist/);
    expect(sections[1]).toContain('<h2 id="pricing-planned">API access</h2>');
    expect(textOf(sections[1] ?? "")).toContain("Planned — not open yet");
    expect(sections[1]).toContain("$0.90");
    expect(sections[1]).toContain('href="/waitlist"');
  });

  it("offers one primary playground action with the sign-in and availability conditions", () => {
    expect(pricingText).toContain("Start with the free playground.");
    expect(html).toContain(
      `class="${chrome.button}" href="${PLAYGROUND_CTA.href}" aria-describedby="pricing-playground-note"`,
    );
    expect(pricingText).toContain(PLAYGROUND_CTA.label);
    expect(pricingText).toContain(
      "Sign in with Google or GitHub to explore multi-talker transcription.",
    );
    expect(pricingText).toContain(PLAYGROUND_CTA.note);
    expect(
      html.match(new RegExp(`class="${chrome.button}"`, "g")),
    ).toHaveLength(1);
    expect(html.indexOf(PLAYGROUND_CTA.href)).toBeLessThan(
      html.indexOf('href="/waitlist"'),
    );
    expect(pricingText).not.toMatch(/unlimited|few minutes|shortly|\bsoon\b/);
  });

  it("bills for audio processed, not submitted", () => {
    expect(pricingText).toMatch(/billing is based on audio processed/i);
    expect(pricingText).toMatch(/not audio submitted/i);
  });

  it("uses the shared availability vocabulary for the playground and the API", () => {
    expect(pricingText).toMatch(/Available now/i);
    expect(pricingText).toMatch(/playground is free/i);
    expect(pricingText).toMatch(/Planned/i);
    expect(pricingText).toMatch(/Not open yet/i);
  });

  // The playground runs HEAT4 since 2026-09-27, so the old two-speaker limit
  // and the four-speaker paid upgrade it promised are both gone (#253).
  it("states the playground's eight-speaker limit and no upgrade", () => {
    expect(
      pricingText.indexOf("up to eight speakers per session, four at a time"),
    ).toBeGreaterThanOrEqual(0);
    expect(pricingText).not.toMatch(/2 speakers|4-speaker|paid upgrade/i);
  });

  // Owner, 2026-09-27: the planned API price covers up to eight speakers.
  it("prices every speaker count up to eight", () => {
    expect(
      pricingText.indexOf("covers every speaker count up to eight speakers"),
    ).toBeGreaterThanOrEqual(0);
  });

  it("states that the API is not open and offers the waitlist", () => {
    expect(pricingText).toMatch(/API is not open yet/i);
    expect(pricingText).toMatch(/join the waitlist/i);
    expect(html).toContain('href="/waitlist"');
  });

  it("does not offer the API for use now", () => {
    expect(pricingText).not.toMatch(/for more speakers, use the API/i);
  });

  it("contains only the permitted numbers", () => {
    const numbers = new Set(pricingText.match(/\d+(?:\.\d+)?/g) ?? []);
    expect(numbers).toEqual(new Set(["0.90"]));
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

  it("names Google only as a sign-in provider and does not name a competitor", () => {
    const withoutSignIn = pricingText.replace(
      "Sign in with Google or GitHub to explore multi-talker transcription.",
      "",
    );
    expect(withoutSignIn).not.toMatch(
      /deepgram|assembly|whisper|google|amazon|azure|openai/i,
    );
  });

  it("does not claim a certification", () => {
    expect(pricingText).not.toMatch(/\bSOC\b|\bISO 27001\b|\bHIPAA\b|\bPCI\b/i);
  });
});
