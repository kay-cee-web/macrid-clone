import { Pill } from "@/components/ui/Pill";

/**
 * The [placeholders] an AI draft left for facts it didn't have. A textarea
 * can't colour its own text, so they're listed under it instead; nothing with
 * one left in goes out on its own.
 */
export function PlaceholderNote({ placeholders }: { placeholders: string[] }) {
  if (!placeholders.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-warn">Fill in before sending</span>
      {placeholders.map((placeholder) => (
        <Pill key={placeholder} tone="warn">
          {placeholder}
        </Pill>
      ))}
    </div>
  );
}
