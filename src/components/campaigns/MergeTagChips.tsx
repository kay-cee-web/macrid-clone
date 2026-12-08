import { MERGE_TAGS } from "@/data/campaigns";

/**
 * The merge tags as small buttons that insert at the caret. `onMouseDown`
 * keeps focus in the field being written, so the caret position survives.
 */
export function MergeTagChips({ onInsert }: { onInsert: (tag: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-faint">Insert</span>
      {MERGE_TAGS.map((tag) => (
        <button
          key={tag}
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onInsert(tag)}
          className="rounded-md bg-raised px-1.5 py-0.5 font-mono text-xs text-muted ring-1 ring-inset ring-line transition-colors hover:text-ink"
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
