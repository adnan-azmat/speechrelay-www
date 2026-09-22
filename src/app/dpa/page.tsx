import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";
import { DATA_PROCESSING_ADDENDUM } from "@/lib/legal";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "/dpa",
  DATA_PROCESSING_ADDENDUM.title,
);

export default function DataProcessingAddendumPage() {
  return <LegalDocument document={DATA_PROCESSING_ADDENDUM} />;
}
