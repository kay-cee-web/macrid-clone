import type { Idea } from "@/types/idea";

/**
 * Finding things out. Most of this needs more of the open web than the agent's
 * tools reach today, so little of it is marked ready.
 */
export const RESEARCH: Idea[] = [
  {
    title: "ICP from my own customers",
    outcomes: ["Built from closed deals", "Size, industry and place", "What set them off"],
    ready: true,
    platforms: [],
    description: "Read my closed deals and describe the customer worth chasing: size, industry, place and what set them off.",
  },
  {
    title: "Product research",
    outcomes: ["Options compared", "Features, price and reviews", "One clear pick"],
    platforms: [],
    description: "When I share a use case, budget and must-haves, compare the options on features, pricing and reviews and recommend one.",
  },
  {
    title: "Competitor comparison",
    outcomes: ["Pricing and features compared", "Where you win and lose", "Refreshed monthly"],
    platforms: ["facebook"],
    description: "Every month, research my competitors on pricing and features and return a comparison table showing where I win and where I lose.",
  },
  {
    title: "Market snapshot",
    outcomes: ["Businesses counted", "What they charge", "Who leads"],
    platforms: ["google_maps"],
    description: "When I name a niche and a place, tell me how many businesses are in it, what they charge and who leads.",
  },
  {
    title: "Knowledge search",
    outcomes: ["Answers from your files", "Citations on every answer", "Gaps flagged"],
    platforms: [],
    description: "When I ask a question about my own files, search them and answer with citations, flagging anything it could not find.",
  },
  {
    title: "Question, answered with sources",
    outcomes: ["A straight answer", "Sources for each part", "No tab hopping"],
    platforms: [],
    description: "When I ask something I'd otherwise search for, answer it and show where each part came from.",
  },
  {
    title: "Before the call",
    outcomes: ["What you know, gathered", "What to read first", "Walk in prepared"],
    ready: true,
    platforms: [],
    description: "Before I meet a company, gather what we know about them and what I should have read first.",
  },
  {
    title: "Pricing sense check",
    outcomes: ["Comparable prices found", "Where yours sits", "Price with confidence"],
    platforms: [],
    description: "When I'm setting a price, tell me what comparable businesses charge and where mine sits.",
  },
  {
    title: "Objection library",
    outcomes: ["Recurring objections listed", "Answers that worked", "Built from real replies"],
    ready: true,
    platforms: [],
    description: "Read my replies and write down the objections that keep coming back, with the answer that worked.",
  },
  {
    title: "Territory sizing",
    outcomes: ["Businesses worth selling to", "Counted before you go", "A clear go or no-go"],
    platforms: ["google_maps"],
    description: "Before I open a new area, count the businesses worth selling to and say whether it's worth the run.",
  },
  {
    title: "Academic sources",
    outcomes: ["Credible sources gathered", "Disagreements shown", "Every claim cited"],
    platforms: [],
    description: "When a question deserves proper sources, gather the credible ones, say where they disagree, and cite every claim.",
  },
  {
    title: "User research themes",
    outcomes: ["Themes ranked by frequency", "The best quote for each", "From interviews and reviews"],
    ready: true,
    platforms: [],
    description: "Turn interviews, replies and reviews into themes ranked by how often they came up, with the quote that says each one best.",
  },
];
