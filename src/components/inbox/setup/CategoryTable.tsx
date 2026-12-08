"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { IconButton } from "@/components/ui/IconButton";
import { Input } from "@/components/ui/Input";
import { MAX_CATEGORIES } from "@/data/inbox";
import type { FormCategory } from "@/lib/inbox/assistantForm";

type CategoryTableProps = {
  categories: FormCategory[];
  errors: Record<string, string>;
  /** False for a mailbox that can only save drafts. */
  canSend: boolean;
  onChange: (index: number, changes: Partial<FormCategory>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
};

const COLUMNS = "md:grid-cols-[11rem_minmax(0,1fr)_5.5rem_5.5rem_7rem_2rem]";

/**
 * Where mail goes and what happens to it there. A category that's off isn't
 * sorted into; sending on its own needs a draft to send. Only the user's own
 * categories can be removed — the six defaults switch off instead.
 */
export function CategoryTable({ categories, errors, canSend, onChange, onAdd, onRemove }: CategoryTableProps) {
  const full = categories.length >= MAX_CATEGORIES;

  return (
    <div className="overflow-hidden rounded-[14px] border border-line bg-surface">
      <div className={`hidden gap-3 border-b border-line px-4 py-2 text-xs text-muted md:grid ${COLUMNS}`}>
        <span>Category</span>
        <span>What belongs in it</span>
        <span>Sorted</span>
        <span>Draft replies</span>
        <span>Send on its own</span>
      </div>
      <ul className="divide-y divide-line">
        {categories.map((category, index) => {
          const error = errors[`category-${index}`];
          const id = `category-${category.key}`;
          return (
            <li key={category.key} className={`grid items-center gap-3 px-4 py-3 ${COLUMNS}`}>
              <div className="grid gap-1">
                <Input
                  aria-label="Category name"
                  value={category.label}
                  invalid={Boolean(error)}
                  onChange={(e) => onChange(index, { label: e.target.value })}
                  placeholder="Press"
                  className="h-9"
                />
                {error && <span className="text-xs text-bad">{error}</span>}
              </div>
              <Input
                aria-label={`What belongs in ${category.label || "this category"}`}
                value={category.about}
                onChange={(e) => onChange(index, { about: e.target.value })}
                placeholder="Journalists, interview requests"
                className="h-9"
              />
              <Checkbox
                id={`${id}-on`}
                label={<span className="md:sr-only">Sorted</span>}
                checked={category.enabled}
                onChange={(e) => onChange(index, { enabled: e.target.checked })}
              />
              <Checkbox
                id={`${id}-draft`}
                label={<span className="md:sr-only">Draft replies</span>}
                checked={category.draft}
                disabled={!category.enabled}
                onChange={(e) => onChange(index, { draft: e.target.checked, ...(!e.target.checked && { autoSend: false }) })}
              />
              <Checkbox
                id={`${id}-send`}
                label={<span className="md:sr-only">Send on its own</span>}
                checked={category.autoSend && canSend}
                disabled={!canSend || !category.enabled || !category.draft}
                title={canSend ? undefined : "Add an SMTP server below to send"}
                onChange={(e) => onChange(index, { autoSend: e.target.checked })}
              />
              {category.custom ? (
                <IconButton label={`Remove ${category.label || "category"}`} size="sm" onClick={() => onRemove(index)}>
                  <Trash2 />
                </IconButton>
              ) : (
                <span aria-hidden className="hidden md:block" />
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3">
        <Button variant="ghost" size="sm" icon={<Plus className="size-4" />} disabled={full} onClick={onAdd}>
          Add category
        </Button>
        <span className="text-xs text-faint">Replies that need review or still hold a [placeholder] always wait for you.</span>
      </div>
    </div>
  );
}
