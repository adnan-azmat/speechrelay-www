import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter, SiteHeader, SiteLockup } from "@/design/site-chrome";
import { SITES } from "@/design/sites";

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
    expect(footer).toContain('aria-current="page"');
  });
});

describe("site chrome", () => {
  it("renders navigation only for live surfaces and marks the current surface", () => {
    const html = renderToStaticMarkup(<SiteHeader current="www" />);
    const nav =
      html.match(/<nav aria-label="Site">([\s\S]*?)<\/nav>/)?.[1] ?? "";
    expect(nav.match(/<a /g) ?? []).toHaveLength(
      SITES.filter((site) => site.live).length,
    );
    expect(nav).not.toContain("status.speechrelay.online");
    expect(nav).toContain('aria-current="page"');
  });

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
