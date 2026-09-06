import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter, SiteHeader } from "@/design/site-chrome";
import { SITES } from "@/design/sites";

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
