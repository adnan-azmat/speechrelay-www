import { ConversationPreview } from "@/components/conversation-preview";
import { pageTitle } from "@/lib/page-title";
import { socialMetadata } from "@/design/social";
import { SITE_ORIGIN } from "@/lib/routes";
import styles from "./page.module.css";

const title = pageTitle("Demo previews");
const description = "Compare three synthetic conversation soundscapes.";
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

const options = [
  {
    id: "clean",
    title: "Clean",
    description: "Just the voices. Every overlap stands out.",
  },
  {
    id: "cafe",
    title: "Café",
    description: "Soft room tone, with a quiet clink of cups.",
  },
  {
    id: "river",
    title: "Riverside",
    description: "Gentle wind and water beneath the conversation.",
  },
] as const;

export default function DemoPreviewPage() {
  return (
    <div className={styles.page}>
      <header>
        <h1>One conversation. Three settings.</h1>
        <p>
          Turn sound on to compare these synthetic examples. Each begins muted.
        </p>
      </header>
      {options.map((option) => (
        <section
          className={styles.option}
          key={option.id}
          id={option.id}
          aria-labelledby={`${option.id}-heading`}
        >
          <div>
            <h2 id={`${option.id}-heading`}>{option.title}</h2>
            <p>{option.description}</p>
          </div>
          <ConversationPreview variant={option.id} />
        </section>
      ))}
    </div>
  );
}
