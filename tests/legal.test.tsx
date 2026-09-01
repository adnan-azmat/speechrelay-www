import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DataProcessingAddendumPage from "@/app/dpa/page";
import PrivacyPage from "@/app/privacy/page";
import TermsPage from "@/app/terms/page";
import { STORAGE_NOT_YET_AVAILABLE } from "@/lib/legal";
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
    expect(privacy).toMatch(/24 hours/);
    expect(privacy).toMatch(/7 days/);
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

  it("includes the operator protections in the terms", () => {
    const terms = legalCopy[1]!.text;
    expect(terms).toContain("Limitation of liability");
    expect(terms).toContain("Customer indemnity");
    expect(terms).toContain("Prohibited use");
    expect(terms).toContain("Suspension and termination");
    expect(terms).toContain("non-refundable");
    expect(terms).toContain("To the maximum extent permitted by law");
    expect(terms).toContain("output is probabilistic");
    expect(terms).toContain("Transcripts may contain errors");
    expect(terms).toContain("Playground sessions are free");
  });

  it("notifies customers about incidents and new sub-processors", () => {
    const notification =
      "The current list is published on this site. Account holders will be notified before a new sub-processor begins processing customer content.";
    for (const page of [legalCopy[0], legalCopy[2]]) {
      expect(page!.text).toContain("without undue delay");
      expect(page!.text).toContain(notification);
    }
  });

  it("does not retain the former three-month liability cap", () => {
    for (const page of legalCopy) {
      expect(page.text).not.toContain("preceding 3 months");
    }
  });

  it("states the effective date in every document", () => {
    for (const page of legalCopy) {
      expect(page.text).toContain("2026-09-01");
    }
  });

  it("qualifies every document with the storage-not-yet-available notice", () => {
    for (const page of legalCopy) {
      expect(
        page.text,
        `${page.title} is missing the storage qualification`,
      ).toContain(STORAGE_NOT_YET_AVAILABLE);
    }
  });

  it("does not assert present-tense storage anywhere", () => {
    const forbidden = [
      /\bis stored\b/i,
      /\bare stored\b/i,
      /\bare retained\b/i,
      /\bis retained\b/i,
      /storage is on by default/i,
      /can delete their stored sessions/i,
    ];
    for (const page of legalCopy) {
      const withoutQualifier = page.text.replaceAll(
        STORAGE_NOT_YET_AVAILABLE,
        "",
      );
      const withoutBenignNegation = withoutQualifier
        .replace(/no derived voiceprint is retained/gi, "")
        .replace(/No audio or transcript is retained[^.]*\./gi, "");
      for (const pattern of forbidden) {
        let textToCheck = withoutBenignNegation;
        if (pattern.source.toLowerCase().includes("storage is on by default")) {
          textToCheck = textToCheck.replace(
            /When session storage becomes available,\s*playground audio and transcripts will be retained for 24 hours when storage is on by default/gi,
            "",
          );
        }
        expect(textToCheck, `${page.title} matched ${pattern}`).not.toMatch(
          pattern,
        );
      }
    }
  });

  it("keeps the published retention durations for playground and API storage", () => {
    for (const page of [legalCopy[0], legalCopy[2]]) {
      expect(
        page!.text,
        `${page!.title} lost the 24-hour playground duration`,
      ).toMatch(/retained for 24 hours/);
      expect(page!.text, `${page!.title} lost the 7-day API duration`).toMatch(
        /retained for 7 days/,
      );
    }
  });

  it("states the same effective date, 2026-09-01, in every document", () => {
    for (const page of legalCopy) {
      expect(page.text, `${page.title} effective date`).toContain(
        "Effective date: 2026-09-01.",
      );
    }
  });

  it("describes account information in the privacy policy", () => {
    const privacy = legalCopy[0]!.text;
    expect(privacy).toContain("email address");
    expect(privacy).toContain("session cookie");
    expect(privacy).toContain("operational logs");
  });

  it("does not claim storage isolation in the DPA", () => {
    const dpa = legalCopy[2]!.text;
    expect(dpa).not.toContain("Storage isolated per project");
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
