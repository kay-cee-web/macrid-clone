import { toNumber } from "@/lib/api/pick";
import type { Paged } from "@/types/campaigns";

type Row = Record<string, unknown>;

/** `{<key>: [...], page, last_page, total}` (seen 2026-12-08 on captures, replies, enrollments and mailings). */
export function pagedOf<T>(data: unknown, key: string, toItem: (row: Row) => T): Paged<T> {
  const body = (data ?? {}) as Row;
  const rows = Array.isArray(body[key]) ? (body[key] as Row[]) : [];
  return {
    items: rows.map(toItem),
    page: toNumber(body.page) || 1,
    lastPage: toNumber(body.last_page) || 1,
    total: toNumber(body.total),
  };
}

/** Drops empty filters, so the query string carries only what narrows the list. */
export function paramsOf(params: Record<string, string | number | boolean | undefined>) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== "" && value !== false));
}
