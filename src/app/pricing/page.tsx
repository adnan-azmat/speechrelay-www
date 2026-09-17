import type { Metadata } from "next";
import { DESCRIPTIONS } from "@/lib/descriptions";
import { pageTitle } from "@/lib/page-title";
import { PRICING } from "@/lib/pricing";
import Link from "next/link";

export const metadata: Metadata = {
  title: pageTitle(PRICING.title),
  description: DESCRIPTIONS["/pricing"],
};

export default function PricingPage() {
  return (
    <div>
      <h1>{PRICING.title}</h1>
      {PRICING.blocks.map((block) => (
        <p key={block.text}>{block.text}</p>
      ))}
      <p>
        <Link href="/waitlist">Join the API waitlist</Link>
      </p>
    </div>
  );
}
