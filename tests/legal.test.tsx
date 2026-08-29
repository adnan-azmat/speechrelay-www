import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DataProcessingAddendumPage from "@/app/dpa/page";
import PrivacyPage from "@/app/privacy/page";
import TermsPage from "@/app/terms/page";
import { textOf } from "./helpers/html";

const pages = [
  { title: "Privacy Policy", html: renderToStaticMarkup(<PrivacyPage />) },
  { title: "Terms of Service", html: renderToStaticMarkup(<TermsPage />) },
  {
    title: "Data Processing Addendum",
    html: renderToStaticMarkup(<DataProcessingAddendumPage />),
  },
] as const;

const legalCopy = pages.map((page) => ({
  ...page,
  text: textOf(page.html),
}));

describe("legal pages", () => {
  it("renders each document with its own title", () => {
    for (const page of legalCopy) {
      expect(page.text).toContain(page.title);
    }
  });

  it("does not name a country or jurisdiction", () => {
    const forbidden = [
      /\bIndia\b/i,
      /\bSingapore\b/i,
      /\bUnited States\b/i,
      /\bUSA\b/i,
      /\bUnited Kingdom\b/i,
      /\bEngland\b/i,
      /\bIreland\b/i,
      /\bGermany\b/i,
      /\bEU\b/i,
      /\bEuropean Union\b/i,
      /\bCalifornia\b/i,
      /\bDelaware\b/i,
    ];
    for (const page of legalCopy) {
      for (const pattern of forbidden) {
        expect(page.text, `${page.title} matched ${pattern}`).not.toMatch(
          pattern,
        );
      }
    }
  });

  it("does not name a company suffix", () => {
    const forbidden = [
      /\bLtd\b/i,
      /\bLimited\b/i,
      /\bPvt\b/i,
      /\bLLC\b/i,
      /\bInc\b/i,
      /\bGmbH\b/i,
      /\bB\.V\./i,
    ];
    for (const page of legalCopy) {
      for (const pattern of forbidden) {
        expect(page.text, `${page.title} matched ${pattern}`).not.toMatch(
          pattern,
        );
      }
    }
  });

  it("states privacy retention, providers, no training, and no voice storage", () => {
    const privacy = legalCopy[0]!.text;
    expect(privacy).toMatch(/7 days/);
    expect(privacy).toMatch(/30 days/);
    expect(privacy).toContain("Microsoft Azure");
    expect(privacy).toContain("Cloudflare");
    expect(privacy).toContain("Stripe");
    expect(privacy).toContain(
      "We never use customer audio or transcripts to train models.",
    );
    expect(privacy).toMatch(/Voice and biometric data are not stored\./);
  });

  it("places recording rights and speaker notice duties on customers", () => {
    const terms = legalCopy[1]!.text;
    expect(terms).toMatch(/Customers are responsible for having the rights/);
    expect(terms).toMatch(/responsible for informing the people speaking/);
  });

  it("does not claim a certification", () => {
    const forbidden = [/\bSOC\b/i, /\bISO 27001\b/i, /\bHIPAA\b/i, /\bPCI\b/i];
    for (const page of legalCopy) {
      for (const pattern of forbidden) {
        expect(page.text, `${page.title} matched ${pattern}`).not.toMatch(
          pattern,
        );
      }
    }
  });

  it("does not make a positive performance claim", () => {
    const forbidden = [
      /real[-\s]?time/i,
      /\bfast(er|est)?\b/i,
      /\binstant/i,
      /accura/i,
      /latenc/i,
      /benchmark/i,
      /best[-\s]in[-\s]class/i,
      /world[-\s]class/i,
      /\bcheaper\b|\blowest\b/i,
    ];
    for (const page of legalCopy) {
      for (const pattern of forbidden) {
        expect(page.text, `${page.title} matched ${pattern}`).not.toMatch(
          pattern,
        );
      }
    }
  });
});
