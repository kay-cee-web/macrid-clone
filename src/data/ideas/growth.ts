import type { Idea } from "@/types/idea";

/** Keeping the customers you have and watching the market you sell into. */
export const GROWTH: Idea[] = [
  {
    title: "Pipeline digest",
    outcomes: ["Pipeline summed up Monday", "Stalled deals flagged", "Next step on each"],
    ready: true,
    platforms: [],
    description: "Every Monday, summarise the pipeline and flag the deals that haven't moved in two weeks with the next step on each.",
  },
  {
    title: "Churn risk alert",
    outcomes: ["Quiet customers caught", "Check-in drafted", "What they last asked about"],
    platforms: [],
    description: "When an active customer goes quiet for two weeks, draft a check-in and note what they last asked about.",
  },
  {
    title: "New signup welcome",
    outcomes: ["A personal welcome sent", "Three things to do first", "A strong first week"],
    platforms: ["email"],
    description: "When a new contact signs up, send a personal welcome with the three things worth doing first.",
  },
  {
    title: "Customer feedback digest",
    outcomes: ["Reviews and replies gathered", "Themes summed up", "What to act on"],
    platforms: ["google_business", "inbox"],
    description: "Every Monday, gather last week's reviews and customer replies and summarise the themes worth acting on.",
  },
  {
    title: "Competitor watch",
    outcomes: ["Rivals' sites checked weekly", "New features spotted", "Price changes flagged"],
    platforms: [],
    description: "Every week, check my competitors' sites and tell me when they ship a feature or change their pricing.",
  },
  {
    title: "Win-back run",
    outcomes: ["Lapsed customers found", "An offer drafted for each", "Run every quarter"],
    platforms: ["email"],
    description: "Every quarter, find the customers who've gone quiet for months and draft the offer worth coming back for.",
  },
  {
    title: "Referral ask",
    outcomes: ["Asked two weeks after a win", "The note drafted for you", "More warm introductions"],
    platforms: ["email"],
    description: "After a deal closes well, wait a fortnight and draft the note asking who else they'd send my way.",
  },
  {
    title: "Upsell watch",
    outcomes: ["Outgrown customers spotted", "What to offer next", "Growth from who you have"],
    ready: true,
    platforms: [],
    description: "Spot the customers who've outgrown what they bought and tell me what to offer each of them next.",
  },
  {
    title: "Review requests",
    outcomes: ["Asked after a happy close", "Pointed to the right page", "More reviews that count"],
    platforms: ["google_business", "email"],
    description: "After a happy close, ask for the review and point them at the page where it counts.",
  },
  {
    title: "Why we lose",
    outcomes: ["Lost deals read monthly", "The top reason named", "What to change"],
    ready: true,
    platforms: [],
    description: "Every month, read the deals that went nowhere and tell me the reason that comes up most.",
  },
  {
    title: "Store health check",
    outcomes: ["Products and stock read", "Low stock flagged", "What's worth pushing"],
    platforms: ["shopify"],
    description: "Read my store's products, stock and orders, and flag what's running out and what's worth pushing.",
  },
  {
    title: "Deal stage upkeep",
    outcomes: ["Deals created as they move", "Stages kept current", "Next action and close date"],
    ready: true,
    platforms: [],
    description: "As deals move, create them, shift them between stages, and keep the next action and close date current.",
  },
  {
    title: "Underperformance breakdown",
    outcomes: ["The likely cause found", "Broken down plainly", "What to change first"],
    ready: true,
    platforms: ["email"],
    description: "When a campaign underperforms, break down what likely caused it and what I should change first.",
  },
  {
    title: "Metric dip alerts",
    outcomes: ["Rates watched daily", "Dips caught early", "Alerts as they happen"],
    platforms: ["slack"],
    description: "Watch my open, reply and conversion rates daily and tell me as soon as one falls out of its usual range.",
  },
];
