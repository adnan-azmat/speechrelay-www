import type { Metadata } from "next";
import { DESCRIPTIONS } from "@/lib/descriptions";
import { pageTitle } from "@/lib/page-title";

const TITLE = "API waitlist";

export const metadata: Metadata = {
  title: pageTitle(TITLE),
  description: DESCRIPTIONS["/waitlist"],
};

export default function WaitlistPage() {
  return (
    <div>
      <h1>{TITLE}</h1>
      <p>The API is not open yet. Access is opening gradually.</p>
      <p>
        Joining the waitlist is for people who want API access when it opens.
      </p>
      <p>
        The way to join is not available on this site yet. This page will
        explain how to join when it is ready.
      </p>
    </div>
  );
}
