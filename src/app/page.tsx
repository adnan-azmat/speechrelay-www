import Link from "next/link";
import chrome from "@/design/site-chrome.module.css";
import { RecordedTranscriptReplay } from "@/design/transcript-replay";
import { DOCS_CTA, FEATURES, PLAYGROUND_CTA } from "@/lib/content";
import styles from "./page.module.css";

export default function Page() {
  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <h1>SpeechRelay</h1>
        <p>
          SpeechRelay is a speech-to-text API for streaming audio with several
          talkers, and it is being built to follow one chosen speaker.
        </p>
        <p>
          <a className={chrome.button} href={PLAYGROUND_CTA.href}>
            {PLAYGROUND_CTA.label}
          </a>
        </p>
        <p className={styles.note}>{PLAYGROUND_CTA.note}</p>
      </section>
      <section aria-labelledby="transcript-example">
        <h2 id="transcript-example">See the transcript</h2>
        <RecordedTranscriptReplay />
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
      <section aria-labelledby="getting-access">
        <h2 id="getting-access">Getting access</h2>
        <p>
          The free playground is the way to get a transcript today. The API is
          not open yet. Join the waitlist to ask for access when it opens.
        </p>
        <p>
          <Link href="/waitlist">Join the API waitlist</Link>
          <span className={styles.secondaryAction}> or </span>
          <a className={chrome.buttonSecondary} href={DOCS_CTA.href}>
            {DOCS_CTA.label}
          </a>
        </p>
      </section>
    </div>
  );
}
