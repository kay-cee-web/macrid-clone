import { Button } from "@/components/ui/Button";
import type { BriefingAction } from "@/types/briefing";

type ReviewControlsProps = {
  approve: BriefingAction | null;
  reject: BriefingAction | null;
  /** Shown only when the item carries an email to edit. */
  canEdit: boolean;
  editing: boolean;
  /** The label of the button whose call is running; every button waits while one does. */
  running: string | null;
  onApprove: () => void;
  onEdit: () => void;
  onReject: () => void;
};

function Key({ letter, children }: { letter: string; children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <kbd className="rounded-md border border-b-2 border-line px-1.5 font-mono text-[11px] font-semibold text-ink">{letter}</kbd>
      {children}
    </span>
  );
}

/**
 * Approve / Edit / Reject under the review stack, with the A, E and R keys
 * named beside them (pointer screens only; a phone has no keyboard to hint at).
 * The approve and reject labels are the item's own ("Approve & send").
 */
export function ReviewControls({ approve, reject, canEdit, editing, running, onApprove, onEdit, onReject }: ReviewControlsProps) {
  const busy = Boolean(running);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {approve && (
        <Button loading={running === approve.label} disabled={busy} onClick={onApprove}>
          {approve.label}
        </Button>
      )}
      {canEdit && (
        <Button variant="secondary" disabled={busy} onClick={onEdit}>
          {editing ? "Done editing" : "Edit"}
        </Button>
      )}
      {reject && (
        <Button variant="secondary" loading={running === reject.label} disabled={busy} onClick={onReject}>
          {reject.label}
        </Button>
      )}
      <span className="ml-auto hidden gap-3 text-xs text-muted can-hover:flex">
        {approve && <Key letter="A">approve</Key>}
        {canEdit && <Key letter="E">edit</Key>}
        {reject && <Key letter="R">reject</Key>}
      </span>
    </div>
  );
}
