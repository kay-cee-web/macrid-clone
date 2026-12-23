import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type HomePanelProps = {
  title: string;
  /** A count beside the title ("Waiting for you 6"); null hides it while loading. */
  count?: number | null;
  /** More of the title row, after the title (Live activity's state and pause); give the last one `ml-auto` to push it right. */
  aside?: ReactNode;
  description: string;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * One of Home's two side-by-side panels: a titled card with a short line under
 * the title, its content, and an optional footer link.
 */
export function HomePanel({ title, count, aside, description, footer, className, children }: HomePanelProps) {
  return (
    <section aria-label={title} className={cn("flex min-w-0 flex-col gap-4 rounded-[20px] border border-line bg-surface p-5 sm:p-6", className)}>
      <header className="grid gap-1">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {typeof count === "number" && (
            <span className="grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 font-mono text-xs font-semibold text-accent-ink tabular-nums">
              {count.toLocaleString()}
            </span>
          )}
          {aside}
        </div>
        <p className="text-sm text-muted">{description}</p>
      </header>
      <div className="min-w-0 flex-1">{children}</div>
      {footer && <div className="border-t border-line pt-3">{footer}</div>}
    </section>
  );
}
