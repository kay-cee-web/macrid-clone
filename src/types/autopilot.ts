/**
 * Autopilot automations (handoff 2026-12-07). An automation, its detail
 * (`step_stats`, `versions`, `runs`), a test run and its steps were all seen
 * 2026-12-08; fixes, suggestions and real runs are the doc's shapes.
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

/** `/automations/draft`, `/revise` and a suggestion's accept: the automation, plus anything it needs to ask. */
export type BuildResult = { automation: Automation | null; questions: string[] };

/** `steps` is what ran (a retried step twice); `graph` is the automation as it stood for this run. */
export type RunDetail = { run: Run; steps: RunStep[]; graph: AutomationStep[] };

export type Fix = {
  id: string;
  automationId: string;
  automationName: string;
  runId: string;
  stepKey: string;
  errorClass: string;
  error: string;
  diagnosis: string;
  /** The proposed change to the step's arguments, or null. */
  proposedArgs: Record<string, unknown> | null;
  /** proposed, auto, approved, applied or rejected. */
  status: string;
  createdAt: string;
};

export type Suggestion = {
  id: string;
  title: string;
  description: string;
  evidenceCount: number;
  examples: string[];
  /** new, accepted or dismissed. */
  status: string;
  automationId: string;
};

/** A Laravel paginator, one page of it. */
export type PageOf<T> = { items: T[]; page: number; lastPage: number; total: number };
