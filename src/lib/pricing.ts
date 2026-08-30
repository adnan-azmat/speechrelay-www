// Pricing copy is kept here, rather than in the page module, so it can be
// reviewed and tested as one source of truth.
export type PricingBlock = {
  text: string;
};

export type PricingDocument = {
  title: string;
  blocks: readonly PricingBlock[];
};

export const PRICING: PricingDocument = {
  title: "Pricing",
  blocks: [
    {
      text: "The playground is free and supports up to 2 speakers per recording.",
    },
    {
      text: "4-speaker sessions are coming to the playground as a paid upgrade. They are not available yet.",
    },
    {
      text: "The API is not open yet. Join the waitlist for API access.",
    },
    { text: "Planned API price: $0.90 USD per audio-hour." },
    {
      text: "An audio-hour is an hour of audio processed. Billing is based on audio processed, not audio submitted.",
    },
    { text: "The planned price covers every speaker count up to 4 speakers." },
    { text: "Prices may change." },
  ],
};
