import type { Metadata } from "next";
import { DESCRIPTIONS } from "@/lib/descriptions";
import { TERMS_OF_SERVICE, type LegalDocument } from "@/lib/legal";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = {
  title: pageTitle(TERMS_OF_SERVICE.title),
  description: DESCRIPTIONS["/terms"],
};

export default function TermsPage() {
  return <LegalPage document={TERMS_OF_SERVICE} />;
}

function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <div>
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
    </div>
  );
}
