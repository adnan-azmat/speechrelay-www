import { PRICING } from "@/lib/pricing";
import Link from "next/link";

export default function PricingPage() {
  return (
    <main>
      <h1>{PRICING.title}</h1>
      {PRICING.blocks.map((block) => (
        <p key={block.text}>{block.text}</p>
      ))}
      <p>
        <Link href="/waitlist">Join the API waitlist</Link>
      </p>
    </main>
  );
}
