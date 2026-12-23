import type { Idea } from "@/types/idea";

export const FUNNELS: Idea[] = [
  {
    title: "Funnel per new offer",
    outcomes: ["Landing page built", "Thank-you page and emails", "Ready for your review"],
    platforms: [],
    description: "When I describe an offer, build its landing page, thank-you page and follow-up emails, then hand the set to me for review.",
  },
  {
    title: "Weak page rewrites",
    outcomes: ["Worst page found weekly", "Headline rewritten", "Call to action sharpened"],
    platforms: [],
    description: "Every Friday, compare my funnels on conversion rate and rewrite the headline and call to action on the worst performer.",
  },
  {
    title: "Instant opt-in follow-up",
    outcomes: ["Welcome sent the same minute", "Customer added to the CRM", "No sign-up left waiting"],
    platforms: ["email", "whatsapp"],
    description: "When a customer fills in a funnel form, send the welcome sequence and create the customer in my CRM the same minute.",
  },
  {
    title: "Split-test variants",
    outcomes: ["Second version for each funnel", "New headline and offer", "Traffic split between them"],
    platforms: [],
    description: "For each live funnel, build a second version with a different headline and offer, and split my traffic between them.",
  },
  {
    title: "Brand check before publish",
    outcomes: ["Colours checked", "Fonts and logo on brand", "Drift fixed before launch"],
    platforms: [],
    description: "Before a funnel publishes, check its colors, fonts and logo against my brand and fix anything that drifts.",
  },
  {
    title: "Top funnel per market",
    outcomes: ["One funnel per market", "Copy adapted, not translated", "Local imagery swapped in"],
    platforms: [],
    description: "Rebuild my top funnel for each market I sell in, with the copy and imagery adapted rather than translated.",
  },
  {
    title: "Weekly funnel scoreboard",
    outcomes: ["Pages ranked every Monday", "Views, clicks and conversion", "The one to fix first"],
    ready: true,
    platforms: [],
    description: "Every Monday, rank my live pages by views, clicks and conversion, and say which one to fix first.",
  },
  {
    title: "Retire dead pages",
    outcomes: ["Unvisited pages listed", "Unpublished once you confirm", "A tidier set of funnels"],
    ready: true,
    platforms: [],
    description: "Every month, list the pages nobody visits any more and unpublish the ones I confirm.",
  },
  {
    title: "Giveaway to funnel",
    outcomes: ["Opt-in page built", "Guide traded for an email", "A list that grows itself"],
    platforms: [],
    description: "When I describe a guide or checklist worth giving away, build the page that trades it for an email.",
  },
  {
    title: "Funnel to deal",
    outcomes: ["Visit-to-deal path traced", "Biggest drop-off found", "Where to fix first"],
    ready: true,
    platforms: [],
    description: "Follow the path from page visit to booked deal and tell me where the most people fall out.",
  },
];
