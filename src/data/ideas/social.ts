import type { Idea } from "@/types/idea";

/**
 * Writing and publishing posts. The agent drafts today. Publishing goes through
 * Creativeklux since the backend dropped its own social connectors (handoff
 * 2026-12-07), so those workflows carry its logo and connect it in place. No
 * chat tool reaches Creativeklux yet (only automations' http steps and AI
 * employees do), so they stay blocked until one does.
 */
const VIA_CREATIVEKLUX = "posting through Creativeklux";

export const SOCIAL: Idea[] = [
  {
    title: "Post drafts in my voice",
    outcomes: ["A LinkedIn post", "An X thread", "An Instagram caption"],
    ready: true,
    platforms: [],
    description: "When I share an idea, write it as a LinkedIn post, an X thread and an Instagram caption, ready to paste.",
  },
  {
    title: "Monthly content calendar",
    outcomes: ["A month planned per network", "Themes and dates", "Hooks and formats"],
    ready: true,
    platforms: [],
    description: "At the start of each month, plan the month's posts per network: themes, dates, hooks and formats.",
  },
  {
    title: "Publish to LinkedIn",
    outcomes: ["Approved drafts posted", "Profile or company page", "At the time you pick"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "When I approve a draft, post it to my LinkedIn profile or company page at the time I pick.",
  },
  {
    title: "Post to X",
    outcomes: ["Post or thread written", "Fits the limit", "Published once approved"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "When I give you an update, write it as a post or a thread that fits the limit and publish it once I approve.",
  },
  {
    title: "Instagram post",
    outcomes: ["Caption written", "Hashtags picked", "Posted to your business account"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "When I share a photo and the point of it, write the caption and hashtags and publish it to my business account.",
  },
  {
    title: "TikTok upload",
    outcomes: ["Caption written", "Hashtags picked", "Posted to your account"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "When I share a short video, write the caption and hashtags and post it to my TikTok account.",
  },
  {
    title: "Facebook page post",
    outcomes: ["Approved posts published", "Straight to your page", "First comments reported"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "When I approve a post, publish it to my Facebook page and tell me about the first comments.",
  },
  {
    title: "Telegram channel update",
    outcomes: ["Announcement written", "Posted to your channel", "Every launch covered"],
    platforms: ["telegram"],
    description: "When something ships, write the announcement and post it to my Telegram channel.",
  },
  {
    title: "Cross-post everywhere",
    outcomes: ["One post, every network", "Length and tone adapted", "Published together"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "When I write one post, adapt it to each network's length and tone and publish them all at once.",
  },
  {
    title: "Publish the week's posts",
    outcomes: ["The week drafted on Monday", "Approved in one go", "Each posted at its best time"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "Every Monday, draft the week's posts, and once I approve them, publish each one at its best time.",
  },
  {
    title: "Social performance recap",
    outcomes: ["The week's stats read", "What worked, named", "Next week's angles"],
    blocked: VIA_CREATIVEKLUX,
    platforms: ["creativeklux"],
    description: "Every Friday, read the week's post stats, say what worked and suggest next week's angles.",
  },
];
