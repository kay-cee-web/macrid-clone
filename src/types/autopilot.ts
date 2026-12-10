/**
 * Step-by-step automations an agent built in chat (handoff 2026-12-07, kept by
 * v2 for the agent's Workflows tab). An automation, its detail (`step_stats`,
 * `versions`, `runs`), a test run and its steps were all seen 2026-12-08.
 */
export type StepType = "tool" | "wait" | "condition" | "notify" | "ask_agent" | "http" | "stop" | (string & {});

export type AutomationStep = {
  key: string;
  type: StepType;
  title: string;
  /** tool */
  tool: string;
  args: Record<string, unknown>;
  /** wait */
  minutes: number;
  /** condition: `if` and its two exits, either of which can be null. */
  condition: { left: string; op: string; right: string } | null;
  then: string | null;
  else: string | null;
  /** notify */
  message: string;
  /** ask_agent (an employee's when `employeeId` is set) */
  prompt: string;
  employeeId: string;
  /** http */
  connectionId: string;
  method: string;
  path: string;
  next: string | null;
};

export type Automation = {
  id: string;
  name: string;
  description: string;
  /** draft, active, paused or error. */
  status: string;
  triggerType: string;
  triggerLabel: string;
  triggerConfig: Record<string, unknown>;
  /** The plan, one plain line each. */
  summary: string[];
  version: number;
  runCount: number;
  failuresCount: number;
  lastError: string;
  lastRunAt: string;
  nextRunAt: string;
  createdAt: string;
  /** Full reads only. */
  steps: AutomationStep[];
  sourcePrompt: string;
  webhookUrl: string;
  /** List rows only. */
  runsThisWeek: number;
  failedThisWeek: number;
  lastResult: string;
  lastResultAt: string;
};

export type StepStat = { runs: number; failed: number; skipped: number; lastError: string };

export type AutomationVersion = { version: number; changeNote: string; createdAt: string };

export type Run = {
  id: string;
  automationId: string;
  automationVersion: number;
  /** queued, running, waiting, waiting_fix, done, partial or failed. */
  status: string;
  isTest: boolean;
  triggerType: string;
  triggerPayload: Record<string, unknown>;
  stepsDone: number;
  tokensCharged: number;
  minutesSaved: number;
  valueUsd: number;
  resumeAt: string;
  error: string;
  startedAt: string;
  finishedAt: string;
  createdAt: string;
};

export type RunStep = {
  id: string;
  stepKey: string;
  type: string;
  tool: string;
  /** done, failed, skipped or simulated (a test). A retried step appears twice. */
  status: string;
  input: unknown;
  output: unknown;
  error: string;
  errorClass: string;
  attempts: number;
  ms: number;
};

export type AutomationDetail = {
  automation: Automation;
  stepStats: Record<string, StepStat>;
  versions: AutomationVersion[];
};

/** `steps` is what ran (a retried step twice); `graph` is the automation as it stood for this run. */
export type RunDetail = { run: Run; steps: RunStep[]; graph: AutomationStep[] };

/** A Laravel paginator, one page of it. */
export type PageOf<T> = { items: T[]; page: number; lastPage: number; total: number };
