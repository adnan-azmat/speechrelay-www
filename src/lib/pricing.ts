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
    { text: "$0.90 USD per audio-hour." },
    {
      text: "An audio-hour is an hour of audio processed. Billing is based on audio processed, not audio submitted.",
    },
    {
      text: "One price covers every speaker count up to 4 speakers.",
    },
    {
      text: "The playground is free and supports up to 2 speakers per recording. For more speakers, use the API.",
    },
    { text: "Prices may change." },
  ],
};
