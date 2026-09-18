import type { Metadata } from "next";
import { AVAILABILITY } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

const TITLE = "API waitlist";

export const metadata: Metadata = pageMetadata("/waitlist", TITLE);

export default function WaitlistPage() {
  return (
    <div>
      <h1>{TITLE}</h1>
      <p>
        <strong>{AVAILABILITY.notOpenYet}:</strong> API access is opening
        gradually.
      </p>
      <p>
        <strong>{AVAILABILITY.planned}:</strong> joining the waitlist is for
        people who want API access when it opens.
      </p>
      <p>
        The way to join is not available on this site yet. This page will
        explain how to join when it is ready.
      </p>
    </div>
  );
}
