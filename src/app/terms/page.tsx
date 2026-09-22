import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";
import { TERMS_OF_SERVICE } from "@/lib/legal";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "/terms",
  TERMS_OF_SERVICE.title,
);

export default function TermsPage() {
  return <LegalDocument document={TERMS_OF_SERVICE} />;
}
