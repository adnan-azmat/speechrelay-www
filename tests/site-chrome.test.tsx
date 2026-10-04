import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AccountSignIn,
  AccountSignedIn,
  SiteFooter,
  SiteHeader,
  SiteLockup,
} from "@/design/site-chrome";
import { SiteNavList } from "@/design/site-nav";
import { DESTINATIONS, LEGAL_LINKS, SITES, siteHref } from "@/design/sites";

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
      <SiteNavList current="docs" currentPath="/" label="Site" />,
    );
    expect(markerFor(index, siteHref("docs"))).toBe("page");

    // On any other page of the site the link leaves the page, so it is the
    // current item in the set, never the current page.
    const subPage = renderToStaticMarkup(
      <SiteNavList current="docs" currentPath="/quickstart" label="Site" />,
    );
    expect(markerFor(subPage, siteHref("docs"))).toBe("true");
  });

  it("marks nothing on the marketing home, which the lock-up already links", () => {
    const home = renderToStaticMarkup(
      <SiteNavList current="www" currentPath="/" label="Site" />,
    );
    expect(home).not.toContain("aria-current");
  });

  it("marks no other site's link", () => {
    const html = renderToStaticMarkup(
      <SiteNavList current="www" currentPath="/" label="Site" />,
    );
    for (const destination of DESTINATIONS.filter(
      (entry) => entry.site !== "www",
    ))
      expect(
        markerFor(html, destination.href),
        destination.label,
      ).toBeUndefined();
  });

  it("marks Pricing as the page only when it is exactly the displayed route (#179)", () => {
    const pricing = DESTINATIONS.find((entry) => entry.label === "Pricing");
    if (!pricing) throw new Error("Pricing is not a destination");
    const onPricing = renderToStaticMarkup(
      <SiteNavList current="www" currentPath="/pricing" label="Site" />,
    );
    expect(markerFor(onPricing, pricing.href)).toBe("page");

    const elsewhere = renderToStaticMarkup(
      <SiteNavList current="www" currentPath="/privacy" label="Site" />,
    );
    expect(markerFor(elsewhere, pricing.href)).toBeUndefined();
  });

  it("takes the marker from the pathname hook in the served chrome", () => {
    usePathname.mockReturnValue("/quickstart");
    expect(
      markerFor(
        renderToStaticMarkup(<SiteHeader current="docs" />),
        siteHref("docs"),
      ),
    ).toBe("true");

    usePathname.mockReturnValue("/");
    expect(
      markerFor(
        renderToStaticMarkup(<SiteHeader current="docs" />),
        siteHref("docs"),
      ),
    ).toBe("page");
  });

  it("applies the same rule to the footer's surfaces nav", () => {
    usePathname.mockReturnValue("/privacy");
    const footer = renderToStaticMarkup(<SiteFooter current="docs" />);
    expect(footer).toContain('aria-label="Surfaces"');
    expect(markerFor(footer, siteHref("docs"))).toBe("true");
  });
});

describe("the product group and the legal links (#179, #177)", () => {
  it("lists the product destinations, pricing included and the dashboard not", () => {
    const html = renderToStaticMarkup(<SiteHeader current="www" />);
    const nav =
      html.match(/<nav aria-label="Site">([\s\S]*?)<\/nav>/)?.[1] ?? "";
    expect(
      [...nav.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(DESTINATIONS.map((destination) => destination.href));
    expect(nav).not.toContain("Dashboard");
    expect(nav).not.toContain("status.speechrelay.online");
  });

  it("links every live surface except home and the dashboard, and never status", () => {
    // Home is the lock-up's link and the dashboard is the account slot's, so
    // neither is repeated in the nav (owner, 2026-09-24; #179).
    const linked = new Set(DESTINATIONS.map((entry) => entry.site));
    for (const site of SITES)
      expect(linked.has(site.id), site.label).toBe(
        site.live && site.id !== "app" && site.id !== "www",
      );
  });

  it("sends the legal links to the published pages on the canonical host", () => {
    expect(LEGAL_LINKS).toEqual([
      {
        href: "https://www.speechrelay.online/privacy",
        label: "Privacy Policy",
      },
      {
        href: "https://www.speechrelay.online/terms",
        label: "Terms of Service",
      },
      {
        href: "https://www.speechrelay.online/dpa",
        label: "Data Processing Addendum",
      },
    ]);
  });
});

describe("the header's mobile menu (#179)", () => {
  const html = renderToStaticMarkup(
    <SiteHeader current="play" account={<AccountSignIn href="/signin" />} />,
  );

  it("labels the toggle and points it at the panel it controls", () => {
    expect(html).toContain(">Menu</button>");
    expect(html).toMatch(
      /<button[^>]*type="button"[^>]*aria-expanded="false"[^>]*aria-controls="site-menu"/,
    );
    expect(html).toContain('id="site-menu"');
  });

  it("folds the destinations and the account into that one panel", () => {
    const panel = html.slice(html.indexOf('id="site-menu"'));
    expect(panel).toContain('aria-label="Site"');
    expect(panel).toContain('aria-label="Account"');
    expect(panel).toContain("Sign in");
    for (const destination of DESTINATIONS)
      expect(panel, destination.label).toContain(destination.href);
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
    // The lock-up home, every destination and the access route.
    const footer = renderToStaticMarkup(<SiteFooter current="docs" />);
    expect(footer.match(/<a /g) ?? []).toHaveLength(DESTINATIONS.length + 2);
    expect(footer).toContain(`href="${siteHref("www")}"`);
    expect(markerFor(footer, siteHref("docs"))).toBeDefined();
  });

  it("sets the legal pages apart from the routes, after them (owner, 2026-09-24)", () => {
    const footer = renderToStaticMarkup(
      <SiteFooter current="docs" legalLinks={LEGAL_LINKS} />,
    );
    const legal = footer.indexOf('aria-label="Legal"');
    expect(legal).toBeGreaterThan(footer.indexOf('aria-label="Access"'));
    expect(footer.slice(0, legal)).toMatch(/footerMain/);
    expect(footer.slice(legal - 60, legal)).toMatch(/footerLegal/);
  });

  it("ends the footer's routes with access: Sign in, or what the site passes (#185)", () => {
    const access = (html: string) =>
      html.match(/<nav aria-label="Access">([\s\S]*?)<\/nav>/)?.[1] ?? "";
    expect(
      access(renderToStaticMarkup(<SiteFooter current="docs" />)),
    ).toContain(`<a href="${siteHref("app")}/signin">Sign in</a>`);
    expect(
      access(
        renderToStaticMarkup(
          <SiteFooter
            current="app"
            access={{ href: "/dashboard", label: "Dashboard" }}
          />,
        ),
      ),
    ).toContain('<a href="/dashboard">Dashboard</a>');
  });

  it("renders the legal links it is given, which every consumer passes (#177)", () => {
    const footer = renderToStaticMarkup(
      <SiteFooter
        legalLinks={[
          {
            href: "https://www.speechrelay.online/privacy",
            label: "Privacy Policy",
          },
        ]}
      />,
    );
    expect(footer).toContain('aria-label="Legal"');
    expect(footer).toContain(
      '<a href="https://www.speechrelay.online/privacy">Privacy Policy</a>',
    );
  });
});

describe("one column system (#114)", () => {
  const design = (file: string) =>
    readFileSync(join(process.cwd(), "src/design", file), "utf8");
  const tokens = design("tokens.css");
  const column =
    "width: min(100% - 2 * var(--page-gutter), var(--layout-page));";

  it("holds the footer at the viewport bottom on a short page (#185)", () => {
    // The body is a column at least one small viewport tall and main takes the
    // slack; without both, a 404 leaves the footer halfway up the screen.
    const base = design("base.css");
    const body = base.slice(
      base.indexOf("body {"),
      base.indexOf("}", base.indexOf("body {")),
    );
    expect(body).toMatch(/min-height:\s*100svh/);
    expect(body).toMatch(/flex-direction:\s*column/);
    const main = base.slice(
      base.indexOf("main {"),
      base.indexOf("}", base.indexOf("main {")),
    );
    expect(main).toMatch(/flex:\s*1 0 auto/);
  });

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

it("marks only shared chrome for print hiding", () => {
  const header = renderToStaticMarkup(<SiteHeader current="www" />);
  const footer = renderToStaticMarkup(<SiteFooter current="www" />);
  expect(header.match(/data-site-chrome="header"/g)).toHaveLength(1);
  expect(footer.match(/data-site-chrome="footer"/g)).toHaveLength(1);
});

// #235: control signs out with a POST; the chrome renders that button so it
// takes the same class as the Dashboard link beside it.
describe("the signed-in account actions", () => {
  it("renders a form action as a POST button styled like the account links", () => {
    const html = renderToStaticMarkup(
      <AccountSignedIn
        name="Ada"
        dashboardHref="/dashboard"
        signOutAction={async () => {}}
      />,
    );
    const linkClass = html.match(/<a class="([^"]+)" href="\/dashboard"/)?.[1];
    const buttonClass = html.match(
      /<button class="([^"]+)" type="submit"/,
    )?.[1];
    expect(linkClass).toBeTruthy();
    expect(buttonClass?.split(" ")).toContain(linkClass);
    expect(html).toContain("<form");
    expect(html).not.toMatch(/<a [^>]*>Sign out/);
  });

  it("renders a sign-out link when given an href", () => {
    const html = renderToStaticMarkup(
      <AccountSignedIn name={null} dashboardHref="/d" signOutHref="/out" />,
    );
    expect(html).toMatch(/<a class="[^"]+" href="\/out">Sign out<\/a>/);
    expect(html).not.toContain("<form");
  });

  // #303: the playground puts saved recordings beside Dashboard.
  it("puts the account's own destinations before Dashboard, as account links", () => {
    const html = renderToStaticMarkup(
      <AccountSignedIn
        name="Ada"
        links={[{ href: "/r", label: "Recordings" }]}
        dashboardHref="/d"
        signOutHref="/out"
      />,
    );
    const recordings = html.match(
      /<a class="([^"]+)" href="\/r">Recordings<\/a>/,
    );
    const dashboard = html.match(
      /<a class="([^"]+)" href="\/d">Dashboard<\/a>/,
    );
    expect(recordings?.[1]).toBe(dashboard?.[1]);
    expect(html.indexOf(recordings![0])).toBeLessThan(
      html.indexOf(dashboard![0]),
    );
  });
});
