import type { Metadata } from "next";
import Link from "next/link";
import { AVAILABILITY, PLAYGROUND_CTA } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { PRICING, type PricingBlock, type PricingRegion } from "@/lib/pricing";
import chrome from "@/design/site-chrome.module.css";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata("/pricing", PRICING.title);

export default function PricingPage() {
  return (
    <div className={styles.pricing}>
      <div className={styles.intro}>
        <h1>{PRICING.title}</h1>
        <p>{PRICING.intro}</p>
      </div>
      <section className={styles.offer} aria-labelledby="pricing-available">
        <div className={styles.offerHeading}>
          <h2 id="pricing-available">Free playground</h2>
          <p className={styles.status}>{AVAILABILITY.availableNow}</p>
        </div>
        <div className={styles.details}>
          <PricingStatements region="available" />
          <p>{PRICING.signIn}</p>
          <div className={styles.action}>
            <a
              className={chrome.button}
              href={PLAYGROUND_CTA.href}
              aria-describedby="pricing-playground-note"
            >
              {PLAYGROUND_CTA.label}
            </a>
            <p id="pricing-playground-note" className={styles.note}>
              {PLAYGROUND_CTA.note}
            </p>
          </div>
        </div>
      </section>
      <section className={styles.offer} aria-labelledby="pricing-planned">
        <div className={styles.offerHeading}>
          <h2 id="pricing-planned">API access</h2>
          <p className={styles.status}>
            {AVAILABILITY.planned} — {AVAILABILITY.notOpenYet.toLowerCase()}
          </p>
        </div>
        <div className={styles.details}>
          <PricingStatements region="planned" />
          <p>
            <Link href="/waitlist">Join the API waitlist</Link>
          </p>
          <aside className={styles.upgrade} aria-labelledby="pricing-upgrade">
            <h3 id="pricing-upgrade">Planned playground upgrade</h3>
            <PricingStatements region="upgrade" />
          </aside>
        </div>
      </section>
    </div>
  );
}

function PricingStatements({ region }: { region: PricingRegion }) {
  return PRICING.blocks
    .filter((block) => block.region === region)
    .map((block) => <PricingStatement block={block} key={block.text} />);
}

function PricingStatement({ block }: { block: PricingBlock }) {
  switch (block.kind) {
    case "price":
      return <p className={styles.price}>{block.text}</p>;
    case "caveat":
      return <p className={styles.caveat}>{block.text}</p>;
    case "definition":
    case "availability":
      return <p>{block.text}</p>;
  }
}
