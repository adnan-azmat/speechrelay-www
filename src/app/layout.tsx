import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FOOTER_LINKS } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_ORIGIN } from "@/lib/routes";
import { AccountSignIn, SiteFooter, SiteHeader } from "@/design/site-chrome";
import { siteHref } from "@/design/sites";
import "@/design/tokens.css";
import "@/design/base.css";

// The home page has no page.tsx metadata of its own, so the layout carries it.
// metadataBase is what makes Next write the share card's URL absolutely;
// without it og:image is emitted as a path and no scraper resolves it.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  ...pageMetadata("/"),
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {/* A static site cannot know who you are and must make no network
            call to find out, so it offers the route and claims nothing. */}
        <SiteHeader
          current="www"
          account={<AccountSignIn href={`${siteHref("app")}/signin`} />}
        />
        <main id="main">{children}</main>
        <SiteFooter current="www" legalLinks={FOOTER_LINKS} />
      </body>
    </html>
  );
}
