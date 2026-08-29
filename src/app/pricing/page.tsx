import { PRICING } from "@/lib/pricing";

export default function PricingPage() {
  return (
    <main>
      <h1>{PRICING.title}</h1>
      {PRICING.blocks.map((block) => (
        <p key={block.text}>{block.text}</p>
      ))}
    </main>
  );
}
