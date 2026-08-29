// Legal copy is kept here, rather than in page modules, so it can be reviewed
// and tested as one source of truth.
export type LegalBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: readonly string[] };

export type LegalDocument = {
  title: string;
  blocks: readonly LegalBlock[];
};

export const PRIVACY_POLICY: LegalDocument = {
  title: "Privacy Policy",
  blocks: [
    {
      type: "paragraph",
      text: "This policy is provided for transparency and is not legal advice.",
    },
    { type: "heading", text: "Who operates the service" },
    {
      type: "paragraph",
      text: "Speech Relay operates a streaming speech-to-text API and web playground. The service offers multi-talker mode, which transcribes several speakers in one conversation and tells them apart, and target-speaker mode, which transcribes only an enrolled speaker.",
    },
    { type: "heading", text: "Audio and transcript storage" },
    {
      type: "list",
      items: [
        "Audio and transcripts are stored in account history so users can review their past sessions in the web app.",
        "Playground storage is on by default. Stored audio and transcripts are retained for 7 days and then deleted automatically.",
        "API storage is off by default and may be enabled for each project. When enabled, stored audio and transcripts are retained for 30 days and then deleted automatically.",
        "Users can turn storage off and can delete their stored sessions at any time.",
      ],
    },
    { type: "heading", text: "Usage records and billing" },
    {
      type: "paragraph",
      text: "We keep usage records for billing: an account identifier, a project identifier, and the number of audio-seconds processed. These records contain no audio and no transcript text. Deleting stored content does not delete these billing records.",
    },
    { type: "heading", text: "Voice data and model training" },
    {
      type: "paragraph",
      text: "Voice and biometric data are not stored. Enrollment audio for target-speaker mode is used for that session and then discarded, and no derived voiceprint is retained.",
    },
    {
      type: "paragraph",
      text: "We never use customer audio or transcripts to train models.",
    },
    { type: "heading", text: "Service providers" },
    {
      type: "list",
      items: [
        "Microsoft Azure provides hosting and processing.",
        "Cloudflare provides network, DNS, and email routing.",
        "Stripe processes payments. Card details go to Stripe and are never seen by Speech Relay.",
      ],
    },
    { type: "heading", text: "Data residency" },
    {
      type: "paragraph",
      text: "We do not offer a data residency or region guarantee.",
    },
    { type: "heading", text: "Age and contact" },
    {
      type: "paragraph",
      text: "The service is not for anyone under 18. For privacy or data requests, contact privacy@speechrelay.online. For other questions, contact contact@speechrelay.online.",
    },
  ],
};

export const TERMS_OF_SERVICE: LegalDocument = {
  title: "Terms of Service",
  blocks: [
    { type: "heading", text: "The service" },
    {
      type: "paragraph",
      text: "Speech Relay provides a streaming speech-to-text API and a web playground. The service includes multi-talker mode and target-speaker mode.",
    },
    { type: "heading", text: "Accounts and payment" },
    {
      type: "paragraph",
      text: "The service is paid and billed according to audio processed. Stripe handles payment processing, and card details are provided to Stripe rather than Speech Relay.",
    },
    { type: "heading", text: "Acceptable use and speaker rights" },
    {
      type: "paragraph",
      text: "Customers are responsible for having the rights to record and submit the audio they provide to the service. Customers are also responsible for informing the people speaking in that audio, or obtaining their consent, where the law requires it.",
    },
    { type: "heading", text: "Storage and deletion" },
    {
      type: "paragraph",
      text: "Storage settings, retention, and deletion are described in the Privacy Policy. Users may turn storage off and delete stored sessions themselves. Billing usage records remain as described in the Privacy Policy.",
    },
    { type: "heading", text: "No data residency commitment" },
    {
      type: "paragraph",
      text: "Speech Relay does not offer a data residency or region guarantee.",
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
      type: "paragraph",
      text: "This addendum is provided for transparency and is not legal advice.",
    },
    { type: "heading", text: "Processing scope and purpose" },
    {
      type: "paragraph",
      text: "Speech Relay processes audio, transcripts, account identifiers, project identifiers, and usage identifiers to provide the streaming speech-to-text API and web playground, maintain account history where storage is enabled, and bill for audio processed.",
    },
    { type: "heading", text: "Duration and deletion" },
    {
      type: "paragraph",
      text: "Playground audio and transcripts are retained for 7 days when storage is on by default. API audio and transcripts are retained for 30 days only when storage is enabled for a project. Stored sessions may be deleted by users and may be deleted on request. At the end of the agreement, Speech Relay will return or delete stored content on request, subject to retained billing usage records.",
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
    { type: "heading", text: "Security measures" },
    {
      type: "list",
      items: [
        "Encryption in transit.",
        "Credentials scoped per project.",
        "Storage isolated per project.",
      ],
    },
    { type: "heading", text: "Voice data and residency" },
    {
      type: "paragraph",
      text: "Voice and biometric data are not stored. Enrollment audio is used for its session and discarded, and no derived voiceprint is retained. Speech Relay does not offer a data residency or region guarantee.",
    },
    { type: "heading", text: "Contact" },
    {
      type: "paragraph",
      text: "For privacy or data requests, contact privacy@speechrelay.online. For other questions, contact contact@speechrelay.online.",
    },
  ],
};
