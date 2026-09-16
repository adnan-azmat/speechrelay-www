import Link from "next/link";
import { FEATURES, PLAYGROUND_CTA } from "@/lib/content";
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
          <a className={styles.cta} href={PLAYGROUND_CTA.href}>
            {PLAYGROUND_CTA.label}
          </a>
        </p>
        <p className={styles.note}>{PLAYGROUND_CTA.note}</p>
      </section>
      <section aria-labelledby="what-it-does">
        <h2 id="what-it-does">What it does</h2>
        <ul className={styles.cards}>
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
              <p className={styles.availability}>{feature.availability}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="getting-access">
        <h2 id="getting-access">Getting access</h2>
        <p>
          The free playground is the way to get a transcript today. The API is
          not open yet. Join the waitlist to ask for access when it opens.
        </p>
        <p>
          <Link href="/waitlist">Join the API waitlist</Link>
        </p>
      </section>
    </div>
  );
}
