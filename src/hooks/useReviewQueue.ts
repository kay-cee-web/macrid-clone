"use client";

import { useEffect, useRef, useState } from "react";
import { useBriefingAction, type DraftText } from "@/hooks/useBriefingAction";
import { insideOverlay, isTyping, reviewable, reviewActions } from "@/lib/home/review";
import type { BriefingNeed } from "@/types/briefing";

export type ReviewMove = "approve" | "reject";

/** How long the card takes to fly off before the next one moves up (matches its transition). */
const LEAVE_MS = 320;

/**
 * The review stack behind "Waiting for you": the top item, its editable draft,
 * and Approve / Edit / Reject — also on the A, E and R keys whenever the user
 * isn't typing. Each move runs the item's own button through
 * `useBriefingAction` (an edited reply is saved first); on success the card
 * flies off at once and `onDone` re-reads the briefing, on failure it stays
 * with the reason on it.
 */
export function useReviewQueue(needs: BriefingNeed[], onDone: () => void) {
  const { running, run } = useBriefingAction(onDone);
  /** Handled here and gone from view, even before the re-read drops them. */
  const [handled, setHandled] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, DraftText>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<ReviewMove | null>(null);
  const [error, setError] = useState<{ id: string; message: string } | null>(null);

  const queue = reviewable(needs).filter((need) => !handled.includes(need.id));
  const top = queue[0] ?? null;
  const original = { subject: top?.draft?.subject ?? "", body: top?.draft?.body ?? "" };
  const text = (top && drafts[top.id]) || original;
  const edited = Boolean(top?.draft) && (text.subject !== original.subject || text.body !== original.body);

  const setText = (next: DraftText) => top && setDrafts((all) => ({ ...all, [top.id]: next }));
  const toggleEdit = () => top?.draft && setEditing((id) => (id === top.id ? null : top.id));

  async function move(kind: ReviewMove) {
    const action = top && reviewActions(top)[kind];
    if (!top || !action || running || leaving) return;
    setError(null);
    const failed = await run({ action, kind: top.kind, ref: top.ref, text, edited, instruction: "" });
    if (failed) return setError({ id: top.id, message: failed });
    setLeaving(kind);
    window.setTimeout(() => {
      setHandled((ids) => [...ids, top.id]);
      setEditing(null);
      setLeaving(null);
    }, LEAVE_MS);
  }

  // The keys read the latest state through a ref, so the listener is bound once.
  const keys = useRef({ active: Boolean(top), move, toggleEdit });
  useEffect(() => {
    keys.current = { active: Boolean(top), move, toggleEdit };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!keys.current.active || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      // Never while typing, or from inside an open dialog or menu (the bell's panel included).
      if (isTyping(event.target) || insideOverlay(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === "a" || key === "r") void keys.current.move(key === "a" ? "approve" : "reject");
      else if (key === "e") keys.current.toggleEdit();
      else return;
      event.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return {
    queue,
    top,
    text,
    setText,
    editing: Boolean(top && editing === top.id),
    toggleEdit,
    leaving,
    running,
    error: top && error?.id === top.id ? error.message : null,
    approve: () => void move("approve"),
    reject: () => void move("reject"),
  };
}
