"use client";

import Link from "next/link";
import { SUGGESTIONS_HREF } from "@/data/autopilot";
import { useAsync } from "@/hooks/useAsync";
import { useSuggestionActions } from "@/hooks/useSuggestionActions";
import { fetchSuggestions } from "@/services/automationSuggestions";
import { SuggestionCard } from "./SuggestionCard";

/** "Suggested for you" above the automations: the new ones, up to three. Says nothing when there are none. */
export function SuggestedStrip() {
  const suggestions = useAsync(() => fetchSuggestions({ status: "new" }), [], "Could not load the suggestions");
  const actions = useSuggestionActions(suggestions.reload);
  const items = suggestions.data?.items.slice(0, 3) ?? [];
  if (!items.length) return null;

  return (
    <section className="grid gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium text-ink">Suggested for you</h2>
        <Link href={SUGGESTIONS_HREF} className="text-sm text-accent hover:underline">See all</Link>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {items.map((suggestion) => (
          <SuggestionCard
            key={suggestion.id}
            suggestion={suggestion}
            busy={actions.busy === suggestion.id}
            onBuild={() => void actions.build(suggestion.id)}
            onDismiss={() => void actions.dismiss(suggestion.id)}
          />
        ))}
      </ul>
    </section>
  );
}
