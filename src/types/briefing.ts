/**
 * The daily briefing (backend doc + routes live 2026-09-30).
 *
 * The point is not to gather everything, it's to refuse to show most of it: one
 * loud section capped at six items, ranked by what goes wrong if it's ignored
 * today, each carrying its own reason for being there. `Today` is a schedule and
 * `know` is FYI — if all three read as equally urgent this is just a second
 * inbox, which is the thing the user was already ignoring.
 *
 * Gathering is plain SQL on the backend, so nothing here can be hallucinated and
 * the numbers are the account's own.
 */

/**
 * An email waiting for a yes (handoff v2): an inbox reply saved in Gmail
 * Drafts, or a first reply / sequence email. Edited in the card before it goes.
 */
export type BriefingDraft = { to: string; subject: string; body: string; hasPlaceholder: boolean };

/**
 * One button on a card (handoff v2). Exactly one of these drives it: `link`
 * navigates; otherwise `method` + `path` is called under the Dexisphere base
 * URL — with `{instruction}` when `asks` is "instruction", with the edited
 * `{subject, body}` when `sendsDraft`, with no body otherwise.
 */
export type BriefingAction = {
  label: string;
  method: string;
  path: string;
  /** The filled button. */
  primary: boolean;
  sendsDraft: boolean;
  /** "instruction": ask for a short instruction first ("make it shorter"). */
  asks: string;
  /** A path inside this app. */
  link: string;
};

/** Ranked by consequence: unanswered reply 90+, meeting within 3h 85, stalled deal 70+, overdue task 40+. */
export type BriefingNeed = {
  /** `kind:ref`. The rows carry no id of their own, and this is stable across reloads. */
  id: string;
  /** Where it came from, shown as a pill: "Inbox", "Tasks", "Deals", "Jira". */
  source: string;
  /**
   * What it is: `task`, `deal`, `reply`, `appointment`, `watch`, and since v2
   * `inbox_reply`, `reply_approval`, `automation_fix`, `automation_stopped`.
   * The older kinds decide what the agent can be asked (`lib/briefing/instructions.ts`).
   */
  kind: string;
  /** The record's own id. A Laravel number, kept as a string; it names the row for the agent. */
  ref: string;
  title: string;
  body: string;
  /**
   * Why it's here *today*: "2 days, no reply", "expires Friday". Without it the
   * user reconstructs the urgency themselves, which is the work they came to
   * avoid — so it is never dropped from the card, however tight the space.
   */
  why: string;
  weight: number;
  /** inbox_reply and reply_approval carry the email itself. */
  draft: BriefingDraft | null;
  /** v2's kinds bring their own buttons; the older kinds (task, deal…) have none and ask the agent. */
  actions: BriefingAction[];
};

/** A count on the strip across the top: `{label: "new customers", value: 43}`; the label is the API's. */
export type BriefingPulse = { label: string; value: number };

/** A line in the schedule. `time` is already formatted ("11:00") or "" for an all-day item. */
export type BriefingToday = { time: string; what: string; sub: string };

/**
 * The backend sends `""` on every row today, so everything reads neutral until
 * it starts marking them. Never inferred from the text — a guess at what counts
 * as a warning is exactly the kind of thing the user would learn to distrust.
 */
export type BriefingTone = "neutral" | "warn" | "good";

/** A line of FYI. A `suggestion` (handoff v2) adds its ref and two buttons: Automate it, Not useful. */
export type BriefingKnow = { tone: BriefingTone; text: string; kind: string; ref: string; actions: BriefingAction[] };

export type Briefing = {
  /** The backend's own line, already personalised: "Good morning, Evan". */
  greeting: string;
  pulse: BriefingPulse[];
  /** At most six. Anything past that is counted in `needsMore`, not listed. */
  needs: BriefingNeed[];
  /** How many ranked below the cap. Shown as a count, never expanded here. */
  needsMore: number;
  today: BriefingToday[];
  know: BriefingKnow[];
  /**
   * Nothing needed the user. This is the success case, not a failure to gather:
   * an assistant that finds four urgent things every morning is justifying
   * itself rather than reading the data.
   */
  empty: boolean;
  /** When it was assembled. The read is cached for five minutes, so this can be that old. */
  builtAt: string;
};

/**
 * The push schedule, stored as JSON in `users.briefing_settings`.
 *
 * **Nothing reads these back.** `GET /briefing` returns no settings block and
 * `POST /briefing/settings` answers `{status, message: "Saved."}` with no echo,
 * so the client cannot show what is actually stored — see the warning on
 * `saveBriefingSettings`.
 */
export type BriefingSettings = {
  enabled: boolean;
  /** Hour of the day in the user's own timezone, 0–23. The scheduler defaults to 8. */
  hour: number;
  /** Skip Saturday and Sunday. */
  weekdays: boolean;
  /** Where the push goes: "whatsapp", "telegram", "slack". */
  channel: string;
};
