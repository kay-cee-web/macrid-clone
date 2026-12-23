import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> & {
  invalid?: boolean;
  /** "sm": a compact, borderless pick for toolbars (Home's "Give it to"). */
  size?: "md" | "sm";
};

/** Native select (keyboard, mobile pickers and optgroups for free), styled to match Input. */
export function Select({ invalid, size = "md", className, children, ...rest }: SelectProps) {
  return (
    <div className={cn("relative", className)}>
      <select
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full appearance-none border text-ink outline-none transition-colors focus:border-accent focus:ring-3 focus:ring-accent-soft",
          "disabled:cursor-not-allowed disabled:opacity-60",
          size === "sm"
            ? "h-8 truncate rounded-lg border-transparent bg-raised pl-2.5 pr-8 text-sm hover:bg-line/60"
            : "h-10 rounded-[10px] bg-surface pl-3 pr-9 text-base hover:border-faint sm:text-sm",
          invalid ? "border-bad" : size === "md" && "border-line",
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className={cn("pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-faint", size === "sm" ? "right-2.5" : "right-3")}
      />
    </div>
  );
}
