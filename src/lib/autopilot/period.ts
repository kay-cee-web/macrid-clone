/**
 * The Value page's periods (handoff 2026-12-07): This month (the default),
 * Last 7 days, Last 30 days, or two days picked by hand. Days are the
 * viewer's own, as `YYYY-MM-DD`, the only form `/value` takes safely.
 */
export type Period = "month" | "7" | "30" | "custom";

export const PERIODS: { value: Period; label: string }[] = [
  { value: "month", label: "This month" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "custom", label: "Custom" },
];

const pad = (n: number) => String(n).padStart(2, "0");
export const dayOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** The two days a preset covers, ending today. */
export function rangeFor(period: Exclude<Period, "custom">, today = new Date()): { from: string; to: string } {
  if (period === "month") return { from: dayOf(new Date(today.getFullYear(), today.getMonth(), 1)), to: dayOf(today) };
  const start = new Date(today);
  start.setDate(today.getDate() - (Number(period) - 1));
  return { from: dayOf(start), to: dayOf(today) };
}

/** Percent change from the previous period, or null when there was nothing before to compare with. */
export const changeFrom = (current: number, previous: number) => (previous > 0 ? ((current - previous) / previous) * 100 : null);
