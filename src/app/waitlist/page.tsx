import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";

const TITLE = "API waitlist";

export const metadata: Metadata = pageMetadata("/waitlist", TITLE);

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
