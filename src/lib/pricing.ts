// Pricing copy is kept here, rather than in the page module, so it can be
// reviewed and tested as one source of truth.
//
// Each block carries a discriminant (#116): what can be used now, what a
// session will cost, and the conditions on that price are three different kinds
// of statement, so the page gives each its own treatment instead of rendering
// one flat list of paragraphs. The region groups the blocks into the sections
// the page shows.
import { AVAILABILITY } from "./content";

export type PricingBlockKind =
  | "availability"
  | "price"
  | "definition"
  | "caveat";

export type PricingRegion = "available" | "planned" | "notOpen";

export type PricingBlock = {
  kind: PricingBlockKind;
  region: PricingRegion;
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
      kind: "availability",
      region: "available",
      text: `${AVAILABILITY.availableNow}: the playground is free and supports up to 2 speakers per recording.`,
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
      text: "The planned price covers every speaker count up to 4 speakers.",
    },
    {
      kind: "definition",
      region: "planned",
      text: "An audio-hour is an hour of audio processed. Billing is based on audio processed, not audio submitted.",
    },
    {
      kind: "availability",
      region: "planned",
      text: `${AVAILABILITY.planned}: 4-speaker sessions are coming to the playground as a paid upgrade. They are ${AVAILABILITY.notOpenYet.toLowerCase()}.`,
    },
    {
      kind: "availability",
      region: "notOpen",
      text: `${AVAILABILITY.notOpenYet}: the API is not open yet. Join the waitlist for API access.`,
    },
  ],
};
