import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter, SiteHeader, SiteLockup } from "@/design/site-chrome";
import { SiteNavList } from "@/design/site-nav";
import { SITES, siteHref } from "@/design/sites";

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn<() => string | null>(() => null),
}));

vi.mock("next/navigation", () => ({ usePathname }));

// The aria-current value on one link, however the chrome was rendered.
function markerFor(html: string, href: string): string | undefined {
  const anchor = [...html.matchAll(/<a href="([^"]+)"([^>]*)>/g)].find(
    (match) => match[1] === href,
  );
  return anchor?.[2]?.match(/aria-current="([a-z]+)"/)?.[1];
}

describe("the mark", () => {
  const lockup = renderToStaticMarkup(<SiteLockup />);

  it("is drawn inline, so wearing it costs no network request", () => {
    // An <img> or a background-image would be a second request on every page
    // and would fail tests/content-policy.test.tsx. The mark has to be markup.
    expect(lockup).toContain("<svg");
    expect(lockup).not.toMatch(/<img|url\(/i);
  });

  it("draws four turns, two of them in the speaker colour", () => {
    expect(lockup.match(/<line /g) ?? []).toHaveLength(4);
    expect(lockup.match(/markSpeaker/g) ?? []).toHaveLength(2);
  });

  it("drops to three turns when compact, so the gaps survive at favicon size", () => {
    const compact = renderToStaticMarkup(<SiteLockup compact />);
    expect(compact.match(/<line /g) ?? []).toHaveLength(3);
  });

  it("leaves the name to the word beside it rather than announcing twice", () => {
    expect(lockup).toContain('aria-hidden="true"');
    expect(lockup).toContain("SpeechRelay");
  });
});

describe("the site nav's current marker (#135)", () => {
  beforeEach(() => usePathname.mockReturnValue(null));

  it("marks the current site as the page only on that site's index route", () => {
    const index = renderToStaticMarkup(
      <SiteNavList current="www" currentPath="/" label="Site" />,
    );
    expect(markerFor(index, siteHref("www"))).toBe("page");

    // On any other page of the site the link leaves the page, so it is the
    // current item in the set, never the current page.
    const subPage = renderToStaticMarkup(
      <SiteNavList current="www" currentPath="/privacy" label="Site" />,
    );
    expect(markerFor(subPage, siteHref("www"))).toBe("true");
  });

  it("marks no other site's link", () => {
    const html = renderToStaticMarkup(
      <SiteNavList current="www" currentPath="/" label="Site" />,
    );
    for (const site of SITES.filter(
      (entry) => entry.live && entry.id !== "www",
    ))
      expect(markerFor(html, site.href), site.label).toBeUndefined();
  });

  it("takes the marker from the pathname hook in the served chrome", () => {
    usePathname.mockReturnValue("/waitlist");
    expect(
      markerFor(
        renderToStaticMarkup(<SiteHeader current="www" />),
        siteHref("www"),
      ),
    ).toBe("true");

    usePathname.mockReturnValue("/");
    expect(
      markerFor(
        renderToStaticMarkup(<SiteHeader current="www" />),
        siteHref("www"),
      ),
    ).toBe("page");
  });

  it("applies the same rule to the footer's surfaces nav", () => {
    usePathname.mockReturnValue("/privacy");
    const footer = renderToStaticMarkup(<SiteFooter current="docs" />);
    expect(footer).toContain('aria-label="Surfaces"');
    expect(markerFor(footer, siteHref("docs"))).toBe("true");
  });

  it("renders navigation only for live surfaces", () => {
    const html = renderToStaticMarkup(<SiteHeader current="www" />);
    const nav =
      html.match(/<nav aria-label="Site">([\s\S]*?)<\/nav>/)?.[1] ?? "";
    expect(nav.match(/<a /g) ?? []).toHaveLength(
      SITES.filter((site) => site.live).length,
    );
    expect(nav).not.toContain("status.speechrelay.online");
  });
});

describe("account state in the chrome (#185)", () => {
  it("puts the account where the site supplies one, and omits it otherwise", () => {
    // The four sites know different things — www and docs are static and can
    // never know who you are — so the header takes a slot rather than a user.
    const withAccount = renderToStaticMarkup(
      <SiteHeader current="play" account={<span>Signed in as Ada</span>} />,
    );
    expect(withAccount).toContain('aria-label="Account"');
    expect(withAccount).toContain("Signed in as Ada");
    expect(renderToStaticMarkup(<SiteHeader current="www" />)).not.toContain(
      'aria-label="Account"',
    );
  });

  it("gives the footer a way on, not just the product's name", () => {
    const footer = renderToStaticMarkup(<SiteFooter current="docs" />);
    const live = SITES.filter((site) => site.live);
    expect(footer.match(/<a /g) ?? []).toHaveLength(live.length);
    expect(markerFor(footer, siteHref("docs"))).toBeDefined();
  });
});

describe("one column system (#114)", () => {
  const design = (file: string) =>
    readFileSync(join(process.cwd(), "src/design", file), "utf8");
  const tokens = design("tokens.css");
  const column =
    "width: min(100% - 2 * var(--page-gutter), var(--layout-page));";

  it("gives the chrome and the page the same column", () => {
    // The defect this guards: chrome on one width and content on another, so
    // the wordmark and the heading below it never share an edge.
    expect(design("site-chrome.module.css")).toContain(column);
    expect(design("base.css")).toContain(column);
  });

  it("defines the prose column, the wide column, the gutter and the section gap", () => {
    expect(tokens).toMatch(/--measure:\s*68ch/);
    expect(tokens).toMatch(/--layout-wide:\s*80rem/);
    expect(tokens).toMatch(/--page-gutter:\s*1rem/);
    expect(tokens).toMatch(/--section-gap:/);
  });

  it("sends paper surfaces to the measure and app surfaces to the wide sheet", () => {
    expect(tokens).toMatch(/--layout-page:\s*var\(--measure\)/);
    const ink = tokens.slice(tokens.indexOf(':root[data-mode="ink"]'));
    expect(ink).toMatch(/--layout-page:\s*var\(--layout-wide\)/);
  });
});

describe("site chrome", () => {
  it("provides a skip link, named navigation, one main landmark, and one page heading", () => {
    const html = renderToStaticMarkup(
      <>
        <SiteHeader current="docs" />
        <main id="main">
          <h1>Example</h1>
        </main>
        <SiteFooter />
      </>,
    );
    expect(html).toContain('href="#main"');
    expect(html).toContain('aria-label="Site"');
    expect(html.match(/<main /g) ?? []).toHaveLength(1);
    expect(html.match(/<h1>/g) ?? []).toHaveLength(1);
  });
});
