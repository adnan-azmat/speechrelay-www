import { FEATURES } from "@/lib/content";

export default function Page() {
  return (
    <>
      <header>
        <p>SpeechRelay</p>
      </header>
      <main>
        <h1>SpeechRelay</h1>
        <p>
          SpeechRelay is a speech-to-text API that transcribes streaming audio
          with several talkers and can follow one chosen speaker.
        </p>
        <section aria-labelledby="what-it-does">
          <h2 id="what-it-does">What it does</h2>
          <ul>
            {FEATURES.map((feature) => (
              <li key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer>
        <p>This page is a placeholder while the SpeechRelay site is built.</p>
      </footer>
    </>
  );
}
