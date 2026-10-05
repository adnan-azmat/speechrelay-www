// All site copy lives here, in one place, so the content rule
// (AGENTS.md: no unmeasured numbers, no claims) can be reviewed and
// tested against a single source. Next.js page modules may only export
// well-known members (default, metadata, ...), so copy cannot live in
// the page file itself.
export type Feature = {
  title: string;
  body: string;
  status: "available" | "planned";
  availability: string;
  availabilityNote: string;
};

export const AVAILABILITY = {
  availableNow: "Available now",
  requiresSignIn: "Requires sign-in",
  planned: "Planned",
  notOpenYet: "Not open yet",
} as const;

// The home page's one-sentence description of the product. The hero renders it
// and the home page's structured data repeats it, so the two cannot drift
// (#156).
export const HOME_DESCRIPTION =
  "SpeechRelay turns streaming audio from several talkers into a transcript, with each voice kept in its own turn.";

export type FooterLink = {
  href: "/privacy" | "/terms" | "/dpa";
  label: string;
};

// The free playground is the only surface a visitor can use today. It is
// sign-in gated, English only (DECISIONS 2026-09-25) and operationally
// limited, so the home and pricing pages state all three beside the action
// rather than sending a visitor there to find out (#32, #309).
export const PLAYGROUND_CTA = {
  label: "Try the free playground",
  href: "https://play.speechrelay.online",
  note: `${AVAILABILITY.requiresSignIn}. English speech only. The playground has limited availability, so a session may be refused.`,
} as const;

export const DOCS_CTA = {
  label: "Read the docs",
  href: "https://docs.speechrelay.online",
} as const;

// The waitlist form (#155). The success note says what happened and nothing
// more: the owner reviews or exports the rows when access opens, and the page
// promises no date, no position and no reply (owner, 2026-09-21).
export const WAITLIST = {
  nameLabel: "Name",
  emailLabel: "Email",
  organizationLabel: "Organization (optional)",
  submit: "Join the waitlist",
  pending: "Sending",
  success:
    "Your details are recorded. API access is opening gradually. Submitting again is safe and updates your details rather than adding a second entry.",
  invalidName: "Enter your name.",
  invalidEmail: "Enter a valid email address.",
  rateLimited: "Too many attempts from this network.",
  rateLimitedRetry: (wait: string) => `Try again in about ${wait}.`,
  unreachable:
    "Could not reach the server. Check your connection and try again.",
  unknown:
    "No answer came back, so your details may or may not be recorded. Submitting again is safe: it updates your details rather than adding a second entry.",
  failed: "Something went wrong. Try again.",
  privacyNote:
    "Your name, email and organization are handled as described in the",
} as const;

export const FEATURES: readonly Feature[] = [
  {
    title: "Streaming transcription",
    body: "Audio goes in over a streaming connection and transcript text comes back over the same stream.",
    status: "available",
    availability: AVAILABILITY.availableNow,
    availabilityNote: `${AVAILABILITY.requiresSignIn}. Limited availability.`,
  },
  {
    title: "Multi-talker transcription",
    body: "Speech from several speakers in one conversation is transcribed and told apart.",
    status: "available",
    availability: AVAILABILITY.availableNow,
    availabilityNote: `${AVAILABILITY.requiresSignIn}. The free playground handles up to eight speakers per session, four at a time.`,
  },
  {
    title: "Target-speaker transcription",
    body: "Given one voice to follow, SpeechRelay returns that speaker's words from a mix of voices.",
    status: "planned",
    availability: AVAILABILITY.planned,
    availabilityNote: `${AVAILABILITY.notOpenYet}. It is not available in the playground or the API.`,
  },
];

// Pricing moved into the shared surfaces nav with #179; this list is the
// legal pages only, which is what the footer's `legalLinks` prop was for.
export const FOOTER_LINKS: readonly FooterLink[] = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/dpa", label: "Data Processing Addendum" },
];
