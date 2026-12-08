import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { Fix, PageOf, Run, RunDetail, RunStep, Suggestion } from "@/types/autopilot";
import type { ValueNumbers, ValueReport } from "@/types/automationValue";
import { asRow, toStep } from "./normalize";

/**
 * Runs (seen 2026-12-08 from a test: run dates are ISO with Z, step dates are
 * zone-less), fixes, suggestions and value. The lists are Laravel paginators
 * under their own key (`{fixes: {data, last_page, total}}`).
 */
type Row = Record<string, unknown>;

const id = (value: unknown) => (value === null || value === undefined ? "" : toText(value));

export function pageOf<T>(value: unknown, toItem: (row: Row) => T): PageOf<T> {
  const page = asRow(value);
  const rows = Array.isArray(page.data) ? page.data.map(asRow) : [];
  return { items: rows.map(toItem), page: toNumber(page.current_page) || 1, lastPage: toNumber(page.last_page) || 1, total: toNumber(page.total) };
}

export function toRun(raw: unknown): Run {
  const row = asRow(raw);
  return {
    id: id(row.id),
    automationId: id(row.automation_id),
    automationVersion: toNumber(row.automation_version),
    status: toText(row.status),
    isTest: toBool(row.is_test, false),
    triggerType: toText(row.trigger_type),
    triggerPayload: asRow(row.trigger_payload),
    stepsDone: toNumber(row.steps_done),
    tokensCharged: toNumber(row.tokens_charged),
    minutesSaved: toNumber(row.minutes_saved),
    valueUsd: toNumber(row.value_usd),
    resumeAt: toUtcIso(row.resume_at),
    error: toText(row.error),
    startedAt: toUtcIso(row.started_at),
    finishedAt: toUtcIso(row.finished_at),
    createdAt: toUtcIso(row.created_at),
  };
}

export function toRunStep(raw: unknown): RunStep {
  const row = asRow(raw);
  return {
    id: id(row.id),
    stepKey: toText(row.step_key),
    type: toText(row.type),
    tool: toText(row.tool),
    status: toText(row.status),
    input: row.input ?? null,
    output: row.output ?? null,
    error: toText(row.error),
    errorClass: toText(row.error_class),
    attempts: toNumber(row.attempts),
    ms: toNumber(row.ms),
  };
}

/** `GET /automation-runs/{id}` and a test both answer `{run: {…, graph: {steps}}, steps}`. */
export function toRunDetail(data: unknown): RunDetail {
  const body = asRow(data);
  const graph = asRow(asRow(body.run).graph).steps;
  return {
    run: toRun(body.run),
    steps: Array.isArray(body.steps) ? body.steps.map(toRunStep) : [],
    graph: Array.isArray(graph) ? graph.map(toStep) : [],
  };
}

export function toFix(raw: unknown): Fix {
  const row = asRow(raw);
  const patch = row.proposed_patch ? asRow(row.proposed_patch) : null;
  return {
    id: id(row.id),
    automationId: id(row.automation_id),
    automationName: toText(row.automation_name),
    runId: id(row.run_id),
    stepKey: toText(row.step_key),
    errorClass: toText(row.error_class),
    error: toText(row.error),
    diagnosis: toText(row.diagnosis),
    proposedArgs: patch ? asRow(patch.args) : null,
    status: toText(row.status),
    createdAt: toUtcIso(row.created_at),
  };
}

export function toSuggestion(raw: unknown): Suggestion {
  const row = asRow(raw);
  return {
    id: id(row.id),
    title: toText(row.title),
    description: toText(row.description),
    evidenceCount: toNumber(row.evidence_count),
    examples: Array.isArray(row.examples) ? row.examples.map(toText).filter(Boolean).slice(0, 3) : [],
    status: toText(row.status),
    automationId: id(row.automation_id),
  };
}

function toNumbers(raw: unknown): ValueNumbers {
  const row = asRow(raw);
  return {
    hoursSaved: toNumber(row.hours_saved),
    moneyCollectedUsd: toNumber(row.money_collected_usd),
    customersFollowedUp: toNumber(row.customers_followed_up),
    runsCompleted: toNumber(row.runs_completed),
    runsFailed: toNumber(row.runs_failed),
    fixesAutomatic: toNumber(row.fixes_automatic),
    fixesApproved: toNumber(row.fixes_approved),
  };
}

/** `{value: {from, to, current, previous, method: {hours_saved, money_collected}}}` (seen 2026-12-08). */
export function toValueReport(data: unknown): ValueReport {
  const value = asRow(asRow(data).value);
  return {
    from: toText(value.from),
    to: toText(value.to),
    current: toNumbers(value.current),
    previous: toNumbers(value.previous),
    method: Object.values(asRow(value.method)).map(toText).filter(Boolean),
  };
}
