import type { Idea } from "@/types/idea";

export const PROSPECTING: Idea[] = [
  {
    title: "Weekly prospect run",
    outcomes: ["A fresh list every Monday", "Businesses scored for fit", "Best matches filed first"],
    platforms: ["google_maps"],
    description: "Every Monday, search my niche and area, score the businesses I could sell to, and file the best of them into a fresh list.",
  },
  {
    title: "Contactable prospects only",
    outcomes: ["No dead-end businesses", "Every row reachable", "Cleaner lists after each search"],
    platforms: ["google_maps"],
    description: "When a search finishes, drop the businesses with no phone, no email and no website so my list is only people I can actually contact.",
  },
  {
    title: "Decision-maker lookup",
    outcomes: ["Owner or lead found", "Profile on every record", "Pitch the right person"],
    platforms: [],
    description: "For every company I capture, find the owner or marketing lead and attach their profile to the customer record.",
  },
  {
    title: "Customer detail enrichment",
    outcomes: ["Missing emails filled in", "Phones and sites added", "Records complete on arrival"],
    platforms: ["google_maps"],
    description: "When a customer lands without an email, phone or website, fill the gaps from its own site and public listings.",
  },
  {
    title: "Company background check",
    outcomes: ["Size and industry at a glance", "Revenue band reported", "Everyone on file listed"],
    ready: true,
    platforms: [],
    description: "When I open a company, report its size, industry, revenue band and everyone else already on file there.",
  },
  {
    title: "Competitor audience watch",
    outcomes: ["Rivals' audience surfaced", "Niche matches kept", "A watch list that grows weekly"],
    platforms: ["facebook"],
    description: "Every week, pull the businesses engaging with my competitors and add the ones that match my niche to a watch list.",
  },
  {
    title: "Duplicate merge on import",
    outcomes: ["No duplicate records", "Imports merged cleanly", "One record per customer"],
    platforms: [],
    description: "Before anything is imported, check it against my existing lists and merge it into the record I already have.",
  },
  {
    title: "Stale list refresh",
    outcomes: ["Closed businesses dropped", "Changed details updated", "Old lists usable again"],
    platforms: ["google_maps", "google_business"],
    description: "Every quarter, re-check an old list, drop the businesses that closed, and update the ones whose details changed.",
  },
  {
    title: "Segment a list",
    outcomes: ["List built from a description", "Pulled from your records", "Headcount reported back"],
    ready: true,
    platforms: [],
    description: "When I describe the people I want, build the list from my records and tell me how many made it in.",
  },
  {
    title: "Customer scoring by intent",
    outcomes: ["Every customer scored", "Hottest leads in one list", "Follow-up where it counts"],
    platforms: [],
    description: "Score every customer on what they've opened and clicked, and move the hottest ones into their own list.",
  },
  {
    title: "Monthly contact cleanup",
    outcomes: ["Duplicates merged", "Broken records fixed", "Cold contacts archived"],
    platforms: [],
    description: "Every month, merge duplicate contacts, fix broken records, and archive the ones that have gone cold.",
  },
  // List health and what each list is worth.
  {
    title: "Monthly list health report",
    outcomes: ["Every list verified", "Valid, risky and dead shown", "Worst list flagged first"],
    ready: true,
    platforms: ["email"],
    description: "Every month, verify each list and tell me what share is valid, risky or dead, worst list first.",
  },
  {
    title: "List quality scoreboard",
    outcomes: ["Lists ranked by results", "Opens, replies and deals", "Size stops fooling you"],
    ready: true,
    platforms: [],
    description: "Rank my lists by how they actually perform — opens, replies and deals — not by how big they are.",
  },
  {
    title: "Inactive address retirement",
    outcomes: ["Six-month sleepers retired", "Sender reputation kept", "Better opens on every send"],
    platforms: ["email"],
    description: "Each month, retire the contacts who haven't opened anything in six months so my reputation holds.",
  },
  {
    title: "Cost per customer tracking",
    outcomes: ["Cost per customer by list", "Cost per closed deal", "Lists ranked weekly"],
    platforms: [],
    description: "Every week, work out what each list cost me per customer and per closed deal, and rank them.",
  },
];
