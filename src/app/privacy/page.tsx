import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";
import { PRIVACY_POLICY } from "@/lib/legal";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "/privacy",
  PRIVACY_POLICY.title,
);

export default function PrivacyPage() {
  return <LegalDocument document={PRIVACY_POLICY} />;
}
