// All site copy lives here, in one place, so the content rule
// (AGENTS.md: no unmeasured numbers, no claims) can be reviewed and
// tested against a single source. Next.js page modules may only export
// well-known members (default, metadata, ...), so copy cannot live in
// the page file itself.
export type Feature = {
  title: string;
  body: string;
  /** Where a visitor can use this today, or that it is still planned. */
  availability: string;
};

export type FooterLink = {
  href: "/privacy" | "/terms" | "/dpa" | "/pricing";
  label: string;
};

// The free playground is the only surface a visitor can use today. It is
// sign-in gated and operationally limited, so the homepage states both beside
// the action rather than sending a visitor there to find out (#32).
export const PLAYGROUND_CTA = {
  label: "Open the free playground",
  href: "https://play.speechrelay.online",
  note: "The playground is free and needs a sign-in. It has limited availability, so a session may wait or be refused.",
} as const;

export const FEATURES: readonly Feature[] = [
  {
    title: "Streaming transcription",
    body: "Audio goes in over a streaming connection and transcript text comes back over the same stream.",
    availability: "Available in the free playground.",
  },
  {
    title: "Multi-talker transcription",
    body: "Speech from several speakers in one conversation is transcribed and told apart.",
    availability:
      "Available in the free playground for recordings with up to two speakers.",
  },
  {
    title: "Target-speaker transcription",
    body: "Given one voice to follow, SpeechRelay returns that speaker's words from a mix of voices.",
    availability: "Planned. Not available in the playground or the API yet.",
  },
];

export const FOOTER_LINKS: readonly FooterLink[] = [
  { href: "/pricing", label: "Pricing" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/dpa", label: "Data Processing Addendum" },
];
