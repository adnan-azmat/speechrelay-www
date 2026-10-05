import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import DataProcessingAddendumPage from "@/app/dpa/page";
import PrivacyPage from "@/app/privacy/page";
import TermsPage from "@/app/terms/page";
import {
  DATA_PROCESSING_ADDENDUM,
  PRIVACY_POLICY,
  TERMS_OF_SERVICE,
  type LegalDocument,
} from "@/lib/legal";
import { textOf } from "./helpers/html";

// Each document carries the date its own wording last changed: the privacy
// policy gained the website statistics item on 2026-10-05 (#313).
const documents = [
  {
    path: "/privacy",
    page: <PrivacyPage />,
    document: PRIVACY_POLICY,
    effective: "2026-10-05",
  },
  {
    path: "/terms",
    page: <TermsPage />,
    document: TERMS_OF_SERVICE,
    effective: "2026-09-24",
  },
  {
    path: "/dpa",
    page: <DataProcessingAddendumPage />,
    document: DATA_PROCESSING_ADDENDUM,
    effective: "2026-09-24",
  },
] as const;

const pages = documents.map(({ path, page, document, effective }) => {
  const html = renderToStaticMarkup(page);
  return { path, document, effective, html, text: textOf(html) };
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
      const date = page.html.indexOf(`Effective date: ${page.effective}.`);
      const contents = page.html.indexOf('aria-label="Contents"');
      const dateClass = page.html.match(
        /<p class="([^"]+)">Effective date:/,
      )?.[1];
      expect(title).toBeGreaterThanOrEqual(0);
      expect(date).toBeGreaterThan(title);
      if (contents >= 0) expect(date).toBeLessThan(contents);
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

  // Governing law waits for the merchant of record (owner, 2026-09-24); the
  // regions where data is processed are facts, not a choice of law.
  it("does not choose a governing law or venue", () => {
    for (const page of pages) {
      expect(page.text, page.document.title).not.toMatch(
        /governed by|laws of|jurisdiction of|courts of/i,
      );
    }
  });

  it("does not name a company suffix", () => {
    const forbidden = [
      /\bLtd\b/i,
      // Case-sensitive: "access limited to" is ordinary prose.
      /\bLimited\b/,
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

  it("states the retention choices, deletion and the storage promise", () => {
    const privacy = pages[0]!.text;
    expect(privacy).toContain("kept in your account for 30 days");
    expect(privacy).toContain("choose 7, 30 or 90 days, or turn saving off");
    expect(privacy).toContain("API: saving is off unless you turn it on");
    for (const page of [pages[0], pages[2]]) {
      // Rests on the lifecycle rule that deletes previous blob versions.
      expect(page!.text).toContain("erased from our storage within 10 days");
    }
  });

  it("names the providers and makes the voice-data promises", () => {
    for (const page of [pages[0], pages[2]]) {
      for (const provider of [
        "Microsoft Azure",
        "Neon",
        "Vercel",
        "Cloudflare",
      ])
        expect(page!.text).toContain(provider);
      expect(page!.text).not.toContain("Stripe");
      expect(page!.text).toMatch(/no(t create)? voiceprints/i);
      expect(page!.text).toMatch(/train/);
    }
  });

  it("carries the consent language for other people in a recording", () => {
    expect(pages[0]!.text).toContain("Other people in your recording");
    expect(pages[0]!.text).toContain(
      "get their consent where the law requires it",
    );
    expect(pages[1]!.text).toContain(
      "you must tell the people in it, and get their consent, where the law requires it",
    );
  });

  it("keeps the operator protections in the terms", () => {
    const terms = pages[1]!.text;
    expect(terms).toContain(
      "Transcripts come from machine learning and can contain errors",
    );
    expect(terms).toContain("not liable for indirect or consequential loss");
    expect(terms).toContain("By signing in you agree to them");
  });

  it("notifies customers about incidents and new providers", () => {
    for (const page of [pages[0], pages[2]]) {
      expect(page!.text).toContain("without undue delay");
    }
  });

  it("states each document's effective date", () => {
    for (const page of pages) {
      expect(page.text, `${page.document.title} effective date`).toContain(
        `Effective date: ${page.effective}.`,
      );
    }
  });

  // Owner-approved wording (2026-10-04, #313), published verbatim before
  // analytics is switched on in any project; a change goes back to the owner.
  it("states the approved website statistics sentence verbatim", () => {
    expect(pages[0]!.text).toContain(
      "Website statistics: when you visit our websites, including the playground and your dashboard, Vercel counts the visit and records the page, the site that linked you, your country, and your browser and device type. It sets no cookies, and these statistics do not identify you. Page addresses that contain a session identifier are shortened before they are recorded.",
    );
  });

  it("describes account information in the privacy policy", () => {
    const privacy = pages[0]!.text;
    expect(privacy).toContain("email address");
    expect(privacy).toContain("A cookie keeps you signed in");
    expect(privacy).toContain("operational logs");
    expect(privacy).toContain("salted hash");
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
