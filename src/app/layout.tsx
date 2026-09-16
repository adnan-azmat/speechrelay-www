import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FOOTER_LINKS } from "@/lib/content";
import { SiteFooter, SiteHeader } from "@/design/site-chrome";
import "@/design/tokens.css";
import "@/design/base.css";

export const metadata: Metadata = {
  title: "SpeechRelay",
  description:
    "Streaming multi-talker transcription, with target-speaker transcription planned.",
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
