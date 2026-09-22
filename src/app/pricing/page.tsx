import type { Metadata } from "next";
import Link from "next/link";
import { AVAILABILITY } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { PRICING, type PricingBlock, type PricingRegion } from "@/lib/pricing";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata("/pricing", PRICING.title);

// The page's structure, in reading order. The headings are the shared
// availability words, so a visitor can see what works today before any prose;
// the price sits in the planned region, above the statements that qualify it.
const REGIONS: readonly {
  id: string;
  region: PricingRegion;
  heading: string;
}[] = [
  {
    id: "pricing-available",
    region: "available",
    heading: AVAILABILITY.availableNow,
  },
  {
    id: "pricing-planned",
    region: "planned",
    heading: AVAILABILITY.planned,
  },
  {
    id: "pricing-not-open",
    region: "notOpen",
    heading: AVAILABILITY.notOpenYet,
  },
];

export default function PricingPage() {
  return (
    <div className={styles.pricing}>
      <h1>{PRICING.title}</h1>
      {REGIONS.map(({ id, region, heading }) => (
        <section className={styles.region} aria-labelledby={id} key={region}>
          <h2 id={id}>{heading}</h2>
          {PRICING.blocks
            .filter((block) => block.region === region)
            .map((block) => (
              <PricingStatement block={block} key={block.text} />
            ))}
          {region === "notOpen" ? (
            <p>
              <Link href="/waitlist">Join the API waitlist</Link>
            </p>
          ) : null}
        </section>
      ))}
    </div>
  );
}

function PricingStatement({ block }: { block: PricingBlock }) {
  switch (block.kind) {
    case "price":
      return <p className={styles.price}>{block.text}</p>;
    case "caveat":
      return <p className={styles.caveat}>{block.text}</p>;
    case "definition":
      return <p className={styles.definition}>{block.text}</p>;
    case "availability":
      return <p>{block.text}</p>;
  }
}
