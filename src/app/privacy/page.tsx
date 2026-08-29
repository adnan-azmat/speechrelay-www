import { PRIVACY_POLICY, type LegalDocument } from "@/lib/legal";

export default function PrivacyPage() {
  return <LegalPage document={PRIVACY_POLICY} />;
}

function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <main>
      <h1>{document.title}</h1>
      {document.blocks.map((block, index) => {
        if (block.type === "heading") {
          return <h2 key={`${block.text}-${index}`}>{block.text}</h2>;
        }
        if (block.type === "paragraph") {
          return <p key={`${block.text}-${index}`}>{block.text}</p>;
        }
        return (
          <ul key={`list-${index}`}>
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        );
      })}
    </main>
  );
}
