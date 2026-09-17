import type { ROUTES } from "@/lib/routes";

// Each page's search-result summary. It restates only what that page already
// says: no number the page does not show, and no digit at all for the home
// page, whose metadata the content-policy test scans (#134).
export const DESCRIPTIONS: Record<(typeof ROUTES)[number], string> = {
  "/": "SpeechRelay is a speech-to-text API for streaming audio with several talkers, being built to follow one chosen speaker. Try the free playground today.",
  "/pricing":
    "SpeechRelay pricing: the playground is free for up to 2 speakers, and the planned API price is $0.90 USD per audio-hour processed. Prices may change.",
  "/privacy":
    "How SpeechRelay handles data: stored service content, account and usage information, service providers and sub-processors, security incidents and contact.",
  "/terms":
    "The terms for using the SpeechRelay API and web playground: accounts and fees, acceptable and prohibited use, storage and deletion, liability and termination.",
  "/dpa":
    "The SpeechRelay data processing addendum: processing scope and purpose, duration and deletion, customer responsibilities, sub-processors and security.",
  "/waitlist":
    "SpeechRelay API access is not open yet and is opening gradually. The waitlist is for people who want API access when it opens; the way to join is coming.",
};
