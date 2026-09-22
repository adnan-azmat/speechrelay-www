import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DataProcessingAddendumPage from "@/app/dpa/page";
import PrivacyPage from "@/app/privacy/page";
import TermsPage from "@/app/terms/page";
import {
  DATA_PROCESSING_ADDENDUM,
  PRIVACY_POLICY,
  STORAGE_NOT_YET_AVAILABLE,
  TERMS_OF_SERVICE,
  type LegalDocument,
} from "@/lib/legal";
import { textOf } from "./helpers/html";

const documents = [
  { path: "/privacy", page: <PrivacyPage />, document: PRIVACY_POLICY },
  { path: "/terms", page: <TermsPage />, document: TERMS_OF_SERVICE },
  {
    path: "/dpa",
    page: <DataProcessingAddendumPage />,
    document: DATA_PROCESSING_ADDENDUM,
  },
] as const;

const pages = documents.map(({ path, page, document }) => {
  const html = renderToStaticMarkup(page);
  return { path, document, html, text: textOf(html) };
});

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

// The policy prose alone. The contents list and the cross-document links are
// navigation added by the renderer, so they are removed before the rendered
// text is compared with the source strings; anything the renderer drops,
// reorders or invents inside the prose then fails this comparison.
function proseText(html: string): string {
  return normalize(textOf(html.replace(/<nav[\s\S]*?<\/nav>/g, " ")));
}

function documentText(document: LegalDocument): string {
  const parts = [document.title];
  for (const block of document.blocks) {
    if (block.type === "list") parts.push(...block.items);
    else parts.push(block.text);
  }
  return normalize(parts.join(" "));
}

describe("legal pages", () => {
  it("renders each document with its own title", () => {
    for (const page of pages) {
      expect(page.text).toContain(page.document.title);
    }
  });

  it("renders every document's full text, in order", () => {
    for (const page of pages) {
      expect(proseText(page.html), page.document.title).toBe(
        documentText(page.document),
      );
    }
  });

  it("gives every heading a unique id and a contents entry", () => {
    for (const page of pages) {
      const headings = [
        ...page.html.matchAll(/<h2 id="([^"]+)"[^>]*>([^<]+)<\/h2>/g),
      ];
      const expected = page.document.blocks.filter(
        (block) => block.type === "heading",
      );
      expect(headings.map((heading) => heading[2])).toEqual(
        expected.map((heading) => heading.text),
      );
      const ids = headings.map((heading) => heading[1]);
      expect(new Set(ids).size).toBe(ids.length);
      for (const [index, id] of ids.entries()) {
        expect(page.html).toContain(
          `<a href="#${id}">${expected[index]!.text}</a>`,
        );
      }
    }
  });

  it("sets the effective date apart from the policy prose", () => {
    for (const page of pages) {
      const title = page.html.indexOf("<h1>");
      const date = page.html.indexOf("Effective date: 2026-09-01.");
      const contents = page.html.indexOf('aria-label="Contents"');
      const dateClass = page.html.match(
        /<p class="([^"]+)">Effective date:/,
      )?.[1];
      expect(title).toBeGreaterThanOrEqual(0);
      expect(date).toBeGreaterThan(title);
      expect(date).toBeLessThan(contents);
      expect(dateClass).toBeDefined();
    }
  });

  it("links each document to the other two, and not to itself", () => {
    for (const page of pages) {
      for (const other of pages) {
        if (other.path === page.path) {
          expect(page.html).not.toContain(`href="${other.path}"`);
          continue;
        }
        expect(page.html).toContain(`href="${other.path}"`);
      }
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
    for (const page of pages) {
      for (const pattern of forbidden) {
        expect(
          page.text,
          `${page.document.title} matched ${pattern}`,
        ).not.toMatch(pattern);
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
    for (const page of pages) {
      for (const pattern of forbidden) {
        expect(
          page.text,
          `${page.document.title} matched ${pattern}`,
        ).not.toMatch(pattern);
      }
    }
  });

  it("states privacy retention, providers, no training, and no voice storage", () => {
    const privacy = pages[0]!.text;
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
    const terms = pages[1]!.text;
    expect(terms).toMatch(/Customers are responsible for having the rights/);
    expect(terms).toMatch(/responsible for informing the people speaking/);
  });

  it("includes the operator protections in the terms", () => {
    const terms = pages[1]!.text;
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
    for (const page of [pages[0], pages[2]]) {
      expect(page!.text).toContain("without undue delay");
      expect(page!.text).toContain(notification);
    }
  });

  it("does not retain the former three-month liability cap", () => {
    for (const page of pages) {
      expect(page.text).not.toContain("preceding 3 months");
    }
  });

  it("states the effective date in every document", () => {
    for (const page of pages) {
      expect(page.text).toContain("2026-09-01");
    }
  });

  it("qualifies every document with the storage-not-yet-available notice", () => {
    for (const page of pages) {
      expect(
        page.text,
        `${page.document.title} is missing the storage qualification`,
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
    for (const page of pages) {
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
        expect(
          textToCheck,
          `${page.document.title} matched ${pattern}`,
        ).not.toMatch(pattern);
      }
    }
  });

  it("keeps the published retention durations for playground and API storage", () => {
    for (const page of [pages[0], pages[2]]) {
      expect(
        page!.text,
        `${page!.document.title} lost the 24-hour playground duration`,
      ).toMatch(/retained for 24 hours/);
      expect(
        page!.text,
        `${page!.document.title} lost the 7-day API duration`,
      ).toMatch(/retained for 7 days/);
    }
  });

  it("states the same effective date, 2026-09-01, in every document", () => {
    for (const page of pages) {
      expect(page.text, `${page.document.title} effective date`).toContain(
        "Effective date: 2026-09-01.",
      );
    }
  });

  it("describes account information in the privacy policy", () => {
    const privacy = pages[0]!.text;
    expect(privacy).toContain("email address");
    expect(privacy).toContain("session cookie");
    expect(privacy).toContain("operational logs");
  });

  it("does not claim storage isolation in the DPA", () => {
    const dpa = pages[2]!.text;
    expect(dpa).not.toContain("Storage isolated per project");
  });

  it("does not claim a certification", () => {
    const forbidden = [/\bSOC\b/i, /\bISO 27001\b/i, /\bHIPAA\b/i, /\bPCI\b/i];
    for (const page of pages) {
      for (const pattern of forbidden) {
        expect(
          page.text,
          `${page.document.title} matched ${pattern}`,
        ).not.toMatch(pattern);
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
    for (const page of pages) {
      for (const pattern of forbidden) {
        expect(
          page.text,
          `${page.document.title} matched ${pattern}`,
        ).not.toMatch(pattern);
      }
    }
  });
});
