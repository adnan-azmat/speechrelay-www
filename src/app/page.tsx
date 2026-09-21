import Link from "next/link";
import chrome from "@/design/site-chrome.module.css";
import { RecordedTranscriptReplay } from "@/design/transcript-replay";
import {
  AVAILABILITY,
  DOCS_CTA,
  FEATURES,
  HOME_DESCRIPTION,
  PLAYGROUND_CTA,
} from "@/lib/content";
import { homeJsonLd } from "@/lib/structured-data";
import styles from "./page.module.css";

export default function Page() {
  return (
    <div className={styles.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: homeJsonLd() }}
      />
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroIntro}>
          <h1 id="hero-heading">Turn overlapping speech into a transcript.</h1>
          <p className={styles.heroLede}>{HOME_DESCRIPTION}</p>
          <div className={styles.heroActions}>
            <a className={chrome.button} href={PLAYGROUND_CTA.href}>
              {PLAYGROUND_CTA.label}
            </a>
            <a className={chrome.buttonSecondary} href={DOCS_CTA.href}>
              {DOCS_CTA.label}
            </a>
          </div>
          <p className={styles.note}>{PLAYGROUND_CTA.note}</p>
        </div>
        <RecordedTranscriptReplay />
        <p className={styles.futureNote}>
          API access is {AVAILABILITY.notOpenYet.toLowerCase()}.{" "}
          <Link href="/waitlist">Join the API waitlist</Link> to ask for access
          when it opens.
        </p>
      </section>
      <section aria-labelledby="what-it-does">
        <h2 id="what-it-does">What it does</h2>
        <div className={styles.featureGroups}>
          {(["available", "planned"] as const).map((status) => {
            const features = FEATURES.filter(
              (feature) => feature.status === status,
            );
            return (
              <section
                aria-labelledby={`${status}-features`}
                className={styles.featureGroup}
                key={status}
              >
                <h3 id={`${status}-features`}>
                  {status === "available" ? "Available now" : "Planned"}
                </h3>
                <ul className={styles.features}>
                  {features.map((feature) => (
                    <li
                      className={styles.feature}
                      data-status={feature.status}
                      key={feature.title}
                    >
                      <h4>{feature.title}</h4>
                      <p>{feature.body}</p>
                      <p className={styles.availability}>
                        <strong className={styles.availabilityLabel}>
                          {feature.availability}
                        </strong>
                        <span>{feature.availabilityNote}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
