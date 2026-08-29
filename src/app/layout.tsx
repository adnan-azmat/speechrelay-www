import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FOOTER_LINKS } from "@/lib/content";

export const metadata: Metadata = {
  title: "SpeechRelay",
  description: "Streaming multi-talker and target-speaker transcription.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer>
          <nav aria-label="Legal">
            <ul>
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </footer>
      </body>
    </html>
  );
}
