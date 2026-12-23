import type { BriefingAction, BriefingNeed } from "@/types/briefing";

/**
 * Home's "Waiting for you" reviews Briefing's items in place, one at a time.
 * Only items whose own buttons can run right here qualify: a button that
 * links away or first asks for an instruction needs the full Briefing card.
 */
const runsInPlace = (action: BriefingAction) => !action.link && action.asks !== "instruction";

/** A = the filled button ("Approve & send"), R = the other ("Reject"). Labels stay the API's. */
export function reviewActions(need: BriefingNeed): { approve: BriefingAction | null; reject: BriefingAction | null } {
  return {
    approve: need.actions.find((action) => action.primary && runsInPlace(action)) ?? null,
    reject: need.actions.find((action) => !action.primary && runsInPlace(action)) ?? null,
  };
}

/** The items Home can review, in Briefing's order (most consequential first). */
export const reviewable = (needs: BriefingNeed[]) => needs.filter((need) => reviewActions(need).approve);

/** Typing somewhere: the review keys must never fire while the user writes (the composer, the draft). */
export function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/** Focus inside a dialog or menu: a key pressed there belongs to it, not to the review stack. */
export function insideOverlay(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("dialog, [role=dialog], [role=menu]"));
}
