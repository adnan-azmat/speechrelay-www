// Legal copy is kept here, rather than in page modules, so it can be reviewed
// and tested as one source of truth.
export type LegalBlock =
  | { type: "date"; text: string }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: readonly string[] };

export type LegalDocument = {
  title: string;
  blocks: readonly LegalBlock[];
};

export const STORAGE_NOT_YET_AVAILABLE =
  "Session storage, the retention periods described here, and the deletion controls described here are not yet available. Today no audio or transcript is stored at all.";

export const PRIVACY_POLICY: LegalDocument = {
  title: "Privacy Policy",
  blocks: [
    {
      type: "date",
      text: "Effective date: 2026-09-01.",
    },
    {
      type: "paragraph",
      text: "This policy describes how Speech Relay handles data.",
    },
    { type: "heading", text: "Service and stored content" },
    {
      type: "paragraph",
      text: STORAGE_NOT_YET_AVAILABLE,
    },
    {
      type: "paragraph",
      text: "Speech Relay operates a streaming speech-to-text API and web playground with multi-talker and target-speaker modes.",
    },
    {
      type: "list",
      items: [
        "When session storage becomes available, audio and transcripts will be stored in account history so users can review their past sessions in the web app.",
        "When session storage becomes available, playground storage will be on by default. Stored audio and transcripts will be retained for 24 hours and then deleted automatically.",
        "When session storage becomes available, API storage will be off by default and may be enabled for each project. When enabled, stored audio and transcripts will be retained for 7 days and then deleted automatically.",
        "When session storage becomes available, users will be able to turn storage off and to delete their stored sessions at any time.",
      ],
    },
    { type: "heading", text: "Account and usage information" },
    {
      type: "paragraph",
      text: "We receive an email address and profile identifier from the sign-in provider. A session cookie keeps the user signed in. We keep operational logs and metrics to run and secure the service.",
    },
    {
      type: "paragraph",
      text: "Joining the API waitlist stores the name, email address and, if you give one, the organization you submit. We use them only to contact you when API access opens. You can ask us to remove them at privacy@speechrelay.online at any time.",
    },
    {
      type: "paragraph",
      text: "We keep usage records for billing: an account identifier, a project identifier, and the number of audio-seconds processed. These records contain no audio and no transcript text. Deleting stored content does not delete these billing records.",
    },
    {
      type: "paragraph",
      text: "Voice and biometric data are not stored. Enrollment audio for target-speaker mode is used for that session and then discarded, and no derived voiceprint is retained.",
    },
    {
      type: "paragraph",
      text: "We never use customer audio or transcripts to train models. We do not offer a data residency or region guarantee.",
    },
    { type: "heading", text: "Service providers and sub-processors" },
    {
      type: "list",
      items: [
        "Microsoft Azure provides hosting and processing.",
        "Cloudflare provides network, DNS, and email routing.",
        "Stripe processes payments. Card details go to Stripe and are never seen by Speech Relay.",
        "GitHub and Google provide sign-in.",
      ],
    },
    {
      type: "paragraph",
      text: "The current list is published on this site. Account holders will be notified before a new sub-processor begins processing customer content.",
    },
    {
      type: "heading",
      text: "Security incidents, account closure, and contact",
    },
    {
      type: "paragraph",
      text: "If Speech Relay becomes aware of a security incident affecting customer content or account information, affected customers will be notified without undue delay.",
    },
    {
      type: "paragraph",
      text: "The service is not for anyone under 18. For privacy or data requests, contact privacy@speechrelay.online. For other questions, contact contact@speechrelay.online.",
    },
    {
      type: "paragraph",
      text: "When an account is closed, stored content is deleted and account information is deleted except for billing records that must be retained as described above.",
    },
    {
      type: "paragraph",
      text: "We may change this policy and will update the effective date when we do.",
    },
  ],
};

export const TERMS_OF_SERVICE: LegalDocument = {
  title: "Terms of Service",
  blocks: [
    {
      type: "date",
      text: "Effective date: 2026-09-01.",
    },
    { type: "heading", text: "The service" },
    {
      type: "paragraph",
      text: "Speech Relay provides a streaming speech-to-text API and a web playground. The service includes multi-talker mode and target-speaker mode.",
    },
    { type: "heading", text: "Accounts, payment, and fees" },
    {
      type: "paragraph",
      text: "The service is paid and billed according to audio processed. Stripe handles payment processing, and card details are provided to Stripe rather than Speech Relay. Charges are based on audio processed, prices are published on the site, and incurred fees are non-refundable. Playground sessions are free within the credit provided. The same terms and privacy policy apply to them, and nothing is owed if the playground is unavailable or changed.",
    },
    { type: "heading", text: "Acceptable use and speaker rights" },
    {
      type: "paragraph",
      text: "Customers are responsible for having the rights to record and submit the audio they provide to the service. Customers are also responsible for informing the people speaking in that audio, or obtaining their consent, where the law requires it.",
    },
    { type: "heading", text: "Prohibited use" },
    {
      type: "paragraph",
      text: "Customers must not submit unlawful content, attempt to breach or overload the service, resell or sublicense the service without permission, or use it to identify or track people without their consent.",
    },
    { type: "heading", text: "Storage and deletion" },
    {
      type: "paragraph",
      text: STORAGE_NOT_YET_AVAILABLE,
    },
    {
      type: "paragraph",
      text: "Storage settings, retention, and deletion are described in the Privacy Policy. When session storage becomes available, users may turn storage off and delete stored sessions themselves. Billing usage records remain as described in the Privacy Policy.",
    },
    { type: "heading", text: "Service provided as is" },
    {
      type: "paragraph",
      text: "The service is provided as is, without a warranty of uninterrupted or error-free operation or a service-level commitment. The service uses machine learning and its output is probabilistic. Transcripts may contain errors, and results vary with the audio — overlapping speech, background noise, accents and recording quality all affect what is returned. Speech Relay makes no claim about the correctness of any transcript and does not warrant that output is fit for any particular purpose. Speech Relay does not offer a data residency or region guarantee.",
    },
    { type: "heading", text: "Limitation of liability" },
    {
      type: "paragraph",
      text: "To the maximum extent permitted by law, Speech Relay is not liable for any loss or damage arising from use of the service, including indirect or consequential loss, lost data, lost profits, or business interruption.",
    },
    { type: "heading", text: "Customer indemnity" },
    {
      type: "paragraph",
      text: "Customers indemnify Speech Relay against claims arising from audio they submitted without the necessary rights or consents.",
    },
    { type: "heading", text: "Suspension and termination" },
    {
      type: "paragraph",
      text: "Speech Relay may suspend or end access for breach or non-payment. Customers may stop using the service at any time.",
    },
    { type: "heading", text: "Changes to these terms" },
    {
      type: "paragraph",
      text: "We may change these terms, will update the effective date, and treat continued use after a change as acceptance.",
    },
    { type: "heading", text: "Age and contact" },
    {
      type: "paragraph",
      text: "The service is not for anyone under 18. For questions about these terms, contact contact@speechrelay.online.",
    },
  ],
};

export const DATA_PROCESSING_ADDENDUM: LegalDocument = {
  title: "Data Processing Addendum",
  blocks: [
    {
      type: "date",
      text: "Effective date: 2026-09-01.",
    },
    {
      type: "paragraph",
      text: "This addendum is provided for transparency and is not legal advice.",
    },
    { type: "heading", text: "Processing scope and purpose" },
    {
      type: "paragraph",
      text: "Speech Relay processes audio, transcripts, account identifiers, project identifiers, and usage identifiers to provide the streaming speech-to-text API and web playground and to bill for audio processed. When session storage becomes available, audio and transcripts will also be processed to maintain account history where storage is enabled.",
    },
    { type: "heading", text: "Duration and deletion" },
    {
      type: "paragraph",
      text: STORAGE_NOT_YET_AVAILABLE,
    },
    {
      type: "paragraph",
      text: "When session storage becomes available, playground audio and transcripts will be retained for 24 hours when storage is on by default, and API audio and transcripts will be retained for 7 days only when storage is enabled for a project. Stored sessions may then be deleted by users and may be deleted on request. At the end of the agreement, Speech Relay will delete stored content on request, subject to retained billing usage records. Data export is not currently offered.",
    },
    { type: "heading", text: "Customer responsibilities" },
    {
      type: "paragraph",
      text: "Customers are responsible for having a lawful basis for the audio they submit and for informing speakers or obtaining consent where required.",
    },
    { type: "heading", text: "Sub-processors" },
    {
      type: "list",
      items: [
        "Microsoft Azure for hosting and processing.",
        "Cloudflare for network, DNS, and email routing.",
        "Stripe for payment processing.",
      ],
    },
    {
      type: "paragraph",
      text: "The current list is published on this site. Account holders will be notified before a new sub-processor begins processing customer content. If Speech Relay becomes aware of a security incident affecting customer content or account information, affected customers will be notified without undue delay.",
    },
    { type: "heading", text: "Security measures" },
    {
      type: "list",
      items: [
        "Encryption in transit.",
        "Credentials scoped per project and revocable.",
        "No audio or transcript is retained by the inference service beyond the session.",
      ],
    },
    { type: "heading", text: "Voice data and residency" },
    {
      type: "paragraph",
      text: "Voice and biometric data are not stored. Enrollment audio is used for its session and discarded, and no derived voiceprint is retained. Speech Relay does not offer a data residency or region guarantee.",
    },
    { type: "heading", text: "Contact and changes" },
    {
      type: "paragraph",
      text: "For privacy or data requests, contact privacy@speechrelay.online. For other questions, contact contact@speechrelay.online.",
    },
    {
      type: "paragraph",
      text: "We may change this addendum and will update the effective date when we do.",
    },
  ],
};
