import type { Idea } from "@/types/idea";

/** Running the company around the selling: updates, meetings, people, process. */
export const CORPORATE: Idea[] = [
  {
    title: "Weekly team update",
    outcomes: ["What closed", "What's stuck", "What's next"],
    ready: true,
    platforms: [],
    description: "Every Friday, draft the update from my deals and tasks: what closed, what's stuck and what's next.",
  },
  {
    title: "Meeting minutes with owners",
    outcomes: ["Decisions recorded", "Owners and dates", "Tasks created"],
    ready: true,
    platforms: [],
    description: "After a meeting, turn my notes into minutes with decisions, owners and dates, and create the tasks.",
  },
  {
    title: "Handover before time off",
    outcomes: ["Open deals listed", "Promised follow-ups", "Who to call about each"],
    ready: true,
    platforms: [],
    description: "Before I'm away, write the handover: open deals, promised follow-ups and who to call about each.",
  },
  {
    title: "New starter's first week",
    outcomes: ["First-week plan drafted", "Intro calls booked", "A smooth start"],
    ready: true,
    platforms: [],
    description: "When someone joins, draft their first-week plan and book the intro calls it needs.",
  },
  {
    title: "Quarterly review pack",
    outcomes: ["Pipeline and campaign numbers", "What moved and what didn't", "What's next"],
    ready: true,
    platforms: [],
    description: "Every quarter, pull the pipeline and campaign numbers and write the review: what moved, what didn't, what's next.",
  },
  {
    title: "Who owns what",
    outcomes: ["Unowned work listed", "Work stuck with people away", "Every Monday"],
    ready: true,
    platforms: [],
    description: "Every Monday, list the tasks and deals nobody owns, and the ones sitting with someone who's away.",
  },
  {
    title: "Answer from our own docs",
    outcomes: ["Answers from your docs", "The source named", "Fewer repeat questions"],
    platforms: [],
    description: "When someone asks how we do something, answer from our documents and say which one it came from.",
  },
  {
    title: "Process written down",
    outcomes: ["Steps written out", "Easy for someone new", "No more asking twice"],
    ready: true,
    platforms: [],
    description: "When I describe how we do something, write it up as steps someone new could follow without asking.",
  },
  {
    title: "Supplier renewal watch",
    outcomes: ["A reminder a month ahead", "What you pay", "What you agreed"],
    platforms: ["email"],
    description: "A month before a contract renews, remind me with what we pay and what we agreed.",
  },
  {
    title: "CV screening",
    outcomes: ["Every CV scored", "Same rubric for all", "Ranked with reasons"],
    ready: true,
    platforms: [],
    description: "When I share a role and the CVs, score every candidate against the same rubric and rank them with the reasons.",
  },
  {
    title: "Interview pack",
    outcomes: ["Questions to ask", "What good sounds like", "A scorecard ready"],
    ready: true,
    platforms: [],
    description: "From a job description, write the questions to ask, what a good answer sounds like, and the scorecard to fill in.",
  },
  {
    title: "Contract and NDA review",
    outcomes: ["Terms summed up", "Dates and obligations", "Clauses worth arguing"],
    ready: true,
    platforms: [],
    description: "When I paste an agreement, summarise the terms, the dates and the obligations, and flag the clauses worth arguing with.",
  },
  {
    title: "Month in review",
    outcomes: ["What was sent", "What it returned", "What changed"],
    ready: true,
    platforms: [],
    description: "On the first of each month, write the review: what was sent, what it returned, and what changed since last month.",
  },
];
