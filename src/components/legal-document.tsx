import Link from "next/link";
import {
  DATA_PROCESSING_ADDENDUM,
  PRIVACY_POLICY,
  TERMS_OF_SERVICE,
  type LegalBlock,
  type LegalDocument as LegalDocumentData,
} from "@/lib/legal";
import styles from "./legal-document.module.css";

// The three published documents are a set, so the renderer knows all of them
// and each page links to the other two.
const DOCUMENTS = [
  { path: "/privacy", document: PRIVACY_POLICY },
  { path: "/terms", document: TERMS_OF_SERVICE },
  { path: "/dpa", document: DATA_PROCESSING_ADDENDUM },
] as const;

export function LegalDocument({ document }: { document: LegalDocumentData }) {
  const contents = document.blocks.filter((block) => block.type === "heading");
  const effectiveDate = document.blocks.find((block) => block.type === "date");

  return (
    <article className={styles.document}>
      <header className={styles.header}>
        <h1>{document.title}</h1>
        {effectiveDate ? (
          <p className={styles.effectiveDate}>{effectiveDate.text}</p>
        ) : null}
      </header>
      {/* A short document with no sections needs no contents list. */}
      {contents.length > 0 ? (
        <nav className={styles.contents} aria-label="Contents">
          <p className={styles.contentsLabel}>Contents</p>
          <ol>
            {contents.map((heading) => (
              <li key={heading.text}>
                <a href={`#${headingId(heading.text)}`}>{heading.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <div className={styles.body}>
        {document.blocks.map((block, index) => renderBlock(block, index))}
      </div>
      <nav className={styles.related} aria-label="Other legal documents">
        <ul>
          {DOCUMENTS.filter((entry) => entry.document !== document).map(
            (entry) => (
              <li key={entry.path}>
                <Link href={entry.path}>{entry.document.title}</Link>
              </li>
            ),
          )}
        </ul>
      </nav>
    </article>
  );
}

function renderBlock(block: LegalBlock, index: number) {
  switch (block.type) {
    case "date":
      // The effective date is rendered in the document header, set apart from
      // the policy prose.
      return null;
    case "heading":
      return (
        <h2
          id={headingId(block.text)}
          tabIndex={-1}
          key={`${block.text}-${index}`}
        >
          {block.text}
        </h2>
      );
    case "paragraph":
      return <p key={`${block.text}-${index}`}>{block.text}</p>;
    case "list":
      return (
        <ul key={`list-${index}`}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
  }
}

// A heading's id is derived from its text, so a fragment link is predictable
// and survives re-rendering. The test asserts the ids stay unique per document.
function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
