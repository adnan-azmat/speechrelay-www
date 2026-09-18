import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FOOTER_LINKS } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_ORIGIN } from "@/lib/routes";
import { SiteFooter, SiteHeader } from "@/design/site-chrome";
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
        <SiteHeader current="www" />
        <main id="main">{children}</main>
        <SiteFooter legalLinks={FOOTER_LINKS} />
      </body>
    </html>
  );
}
