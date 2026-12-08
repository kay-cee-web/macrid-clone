import { CircleAlert, Inbox, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { InboxTab } from "@/data/inbox";
import type { InboxItem } from "@/types/inbox";
import { InboxRow } from "./InboxRow";

type InboxListProps = {
  status: "loading" | "ready" | "error";
  error: string | null;
  items: InboxItem[];
  tab: InboxTab;
  /** Any filter or search narrowing the list. */
  filtered: boolean;
  categories: Map<string, string>;
  onRetry: () => void;
};

/** Each tab says something different when there's nothing in it. */
const EMPTY: Record<InboxTab, string> = {
  waiting: "Nothing is waiting on you",
  all: "No mail sorted yet",
  review: "Nothing needs your review",
  sent: "No replies sent yet",
};

/** The sorted mail, or the state standing in for it. */
export function InboxList({ status, error, items, tab, filtered, categories, onRetry }: InboxListProps) {
  if (status === "loading") {
    return (
      <div className="grid gap-2">
        {[0, 1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-16 rounded-[14px]" />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <EmptyState
        tone="bad"
        icon={<CircleAlert />}
        title="Couldn't load your inbox"
        description={error}
        action={<Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>}
      />
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={tab === "waiting" && !filtered ? <MailCheck /> : <Inbox />}
        title={filtered ? "No mail matches" : EMPTY[tab]}
      />
    );
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
      {items.map((item) => (
        <InboxRow key={item.id} item={item} categoryLabel={categories.get(item.category) ?? item.category} />
      ))}
    </ul>
  );
}
