import type { Idea } from "@/types/idea";

/** Making the words and pictures: Macrid's content generator, widened. */
export const CREATIVE: Idea[] = [
  {
    title: "Social content per platform",
    outcomes: ["Post ideas and hooks", "Captions in your voice", "Held for your approval"],
    platforms: ["facebook"],
    description: "When I give you a campaign goal and a platform, draft the post ideas, hooks and captions in my brand voice and hold them for approval.",
  },
  {
    title: "SEO content briefs",
    outcomes: ["Metadata written", "Heading outline", "A first draft to edit"],
    platforms: [],
    description: "When I pick a keyword and audience, turn it into a full brief: on-page metadata, heading outline and a first draft.",
  },
  {
    title: "Repurpose one piece",
    outcomes: ["Posts from one piece", "A newsletter too", "A short script"],
    ready: true,
    platforms: [],
    description: "When I share an article or a recording, turn it into posts, a newsletter and a short script, each in my voice.",
  },
  {
    title: "Brand voice guide",
    outcomes: ["Voice drawn from your best", "Rules new copy follows", "One voice everywhere"],
    ready: true,
    platforms: [],
    description: "From my best emails and pages, write the voice guide every new piece of copy should follow.",
  },
  {
    title: "Ad angles",
    outcomes: ["Five ads, five angles", "Who each one is for", "Ready to test"],
    ready: true,
    platforms: [],
    description: "For one offer, write five ads that each sell it from a different angle, and say who each one is for.",
  },
  {
    title: "Campaign visuals",
    outcomes: ["Images for each campaign", "In your colours", "Sized for every placement"],
    blocked: "an image tool for agents",
    platforms: [],
    description: "When a campaign is written, generate the images to go with it in my colours and sizes.",
  },
  {
    title: "Weekly post queue",
    outcomes: ["The week's posts drafted", "From what you're working on", "Held for your approval"],
    platforms: ["facebook"],
    description: "Every Monday, draft the week's posts from what I'm working on and hold them for me to approve.",
  },
  {
    title: "Newsletter from the month",
    outcomes: ["Monthly newsletter drafted", "Built from what happened", "Worth reading to the end"],
    ready: true,
    platforms: ["email"],
    description: "At the end of each month, turn what actually happened into a newsletter people would finish.",
  },
  {
    title: "Case study from a win",
    outcomes: ["The problem and the approach", "Numbers that prove it", "Ready to share"],
    ready: true,
    platforms: [],
    description: "When a deal closes well, write the case study: the problem, what we did, and the numbers.",
  },
  {
    title: "Reply in my voice",
    outcomes: ["Replies drafted for you", "Sounds like you", "Ready to send or tweak"],
    ready: true,
    platforms: [],
    description: "When I paste something I have to answer, draft the reply the way I'd write it, not the way a robot would.",
  },
  {
    title: "Top-performing copy",
    outcomes: ["Best subject lines found", "Best headlines found", "The pattern behind them"],
    ready: true,
    platforms: ["email"],
    description: "Each quarter, find the subject lines and headlines that earned the most replies and show me the pattern behind them.",
  },
  {
    title: "Spam-filter copy check",
    outcomes: ["Risky phrases flagged", "Rewrites side by side", "Copy that lands in inboxes"],
    ready: true,
    platforms: ["email"],
    description: "Before I send, flag the subject lines and phrases likely to trip spam filters and show me a rewrite beside them.",
  },
];
