import { FEATURES } from "@/lib/content";
import styles from "./page.module.css";

export default function Page() {
  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <h1>SpeechRelay</h1>
        <p>
          SpeechRelay is a speech-to-text API that transcribes streaming audio
          with several talkers and can follow one chosen speaker.
        </p>
      </section>
      <section aria-labelledby="what-it-does">
        <h2 id="what-it-does">What it does</h2>
        <ul className={styles.cards}>
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
