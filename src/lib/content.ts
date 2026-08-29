// All site copy lives here, in one place, so the content rule
// (CLAUDE.md: no unmeasured numbers, no claims) can be reviewed and
// tested against a single source. Next.js page modules may only export
// well-known members (default, metadata, ...), so copy cannot live in
// the page file itself.
export type Feature = {
  title: string;
  body: string;
};

export type FooterLink = {
  href: "/privacy" | "/terms" | "/dpa" | "/pricing";
  label: string;
};

export const FEATURES: readonly Feature[] = [
  {
    title: "Streaming transcription",
    body: "Audio goes in over a streaming connection and transcript text comes back over the same stream.",
  },
  {
    title: "Multi-talker transcription",
    body: "Speech from several speakers in one conversation is transcribed and told apart.",
  },
  {
    title: "Target-speaker transcription",
    body: "Given one voice to follow, SpeechRelay returns that speaker's words from a mix of voices.",
  },
];

export const FOOTER_LINKS: readonly FooterLink[] = [
  { href: "/pricing", label: "Pricing" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/dpa", label: "Data Processing Addendum" },
];
