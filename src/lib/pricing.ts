export type PricingBlockKind =
  | "availability"
  | "price"
  | "definition"
  | "caveat";

export type PricingRegion = "available" | "planned";

export type PricingBlock = {
  kind: PricingBlockKind;
  region: PricingRegion;
  text: string;
};

export type PricingDocument = {
  title: string;
  intro: string;
  signIn: string;
  blocks: readonly PricingBlock[];
};

export const PRICING: PricingDocument = {
  title: "Pricing",
  intro: "Start with the free playground.",
  signIn:
    "Sign in with Google or GitHub to explore multi-talker transcription.",
  blocks: [
    {
      kind: "availability",
      region: "available",
      text: "The playground is free and handles up to eight speakers per session, four at a time.",
    },
    {
      kind: "price",
      region: "planned",
      text: "Planned API price: $0.90 USD per audio-hour.",
    },
    {
      kind: "caveat",
      region: "planned",
      text: "Prices may change.",
    },
    {
      kind: "definition",
      region: "planned",
      text: "The planned price covers every speaker count up to eight speakers.",
    },
    {
      kind: "definition",
      region: "planned",
      text: "An audio-hour is an hour of audio processed. Billing is based on audio processed, not audio submitted.",
    },
    {
      kind: "availability",
      region: "planned",
      text: "The API is not open yet. Join the waitlist for API access.",
    },
  ],
};
