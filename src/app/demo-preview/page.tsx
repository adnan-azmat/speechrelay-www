import { RecordedTranscriptReplay } from "@/design/transcript-replay";
import { pageTitle } from "@/lib/page-title";
import { socialMetadata } from "@/design/social";
import { SITE_ORIGIN } from "@/lib/routes";
import styles from "./page.module.css";

const title = pageTitle("Café demo");
const description = "A synthetic conversation with café ambience.";
export const metadata = {
  title,
  description,
  ...socialMetadata({
    origin: SITE_ORIGIN,
    path: "/demo-preview",
    title,
    description,
  }),
  robots: { index: false, follow: false },
};

export default function DemoPreviewPage() {
  return (
    <div className={styles.page}>
      <header id="cafe">
        <h1>Café</h1>
        <p>Soft room tone, with a quiet clink of cups.</p>
      </header>
      <RecordedTranscriptReplay />
    </div>
  );
}
