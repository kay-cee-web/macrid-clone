import type { PlatformId } from "@/data/platforms";

/**
 * Categories are the user-facing headings, not the Macrid area names: the first
 * three cover Prospect Finder, Funnels and Outreach in that order. CRM,
 * deliverability and analytics work have no heading of their own: they sit
 * with the category the work serves (sending checks under Message sending,
 * list health under Customer sourcing, reports where they're read).
 */
export type IdeaCategory =
  | "Customer sourcing"
  | "Page building"
  | "Message sending"
  | "Creative"
  /** Writing and publishing posts on social networks. */
  | "Social media"
  /** Video, podcast and press work: scripts, show notes, pitches. */
  | "Media"
  | "Research"
  | "Work productivity"
  | "Business growth"
  | "Money handling"
  | "Corporate"
  | "Education"
  /** Standing reminders and personal routines the agent runs on a schedule. */
  | "Reminders";

/** A standing task an agent could be given. The description opens with when it runs. */
export type Idea = {
  title: string;
  description: string;
  platforms: PlatformId[];
  /** Three short results the user gets, shown as ✓ lines on the cover like a role card's. */
  outcomes: [string, string, string];
  /** Works end to end today. Absent means "needs setup", the cautious default. */
  ready?: boolean;
  /** Names something that has to be bought or built first. */
  blocked?: string;
};
