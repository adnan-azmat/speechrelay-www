import type { Metadata } from "next";
import Link from "next/link";
import { AVAILABILITY, WAITLIST } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { WaitlistForm } from "./waitlist-form";

const TITLE = "API waitlist";

export const metadata: Metadata = pageMetadata("/waitlist", TITLE);

export default function WaitlistPage() {
  return (
    <div>
      <h1>{TITLE}</h1>
      <p>
        <strong>{AVAILABILITY.notOpenYet}:</strong> API access is opening
        gradually. Joining the waitlist is for people who want API access when
        it opens.
      </p>
      <WaitlistForm />
      <p>
        {WAITLIST.privacyNote} <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </div>
  );
}
