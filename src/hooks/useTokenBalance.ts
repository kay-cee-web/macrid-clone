"use client";

import { useSyncExternalStore } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getServerTokenBalance, getTokenBalance, subscribeTokenBalance } from "@/lib/tokens/balance";

/** `num_tokens` off the user row; missing or unreadable is null (no pill), never 0 ("No tokens left"). */
function accountBalance(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/**
 * Tokens left on the account: the last chat reply's `tokens_remaining` when
 * this session has had one, else `num_tokens` from `GET /user` — the same
 * running balance (seen 2026-12-24: 96,321 on both) — so it shows from the
 * first load instead of only after a message.
 */
export function useTokenBalance() {
  const fromChat = useSyncExternalStore(subscribeTokenBalance, getTokenBalance, getServerTokenBalance);
  const { user } = useAuth();
  return fromChat ?? accountBalance(user?.num_tokens);
}
