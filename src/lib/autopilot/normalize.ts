import { toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { Automation, AutomationDetail, AutomationStep, BuildResult, StepStat } from "@/types/autopilot";

/**
 * Automation payloads as seen 2026-12-08: list rows inside a Laravel paginator,
 * and `GET /automations/{id}` = `{automation, step_stats, versions, runs}`.
 * Dates come zone-less (UTC) and go through `toUtcIso`.
 */
type Row = Record<string, unknown>;

export const asRow = (value: unknown): Row => (value && typeof value === "object" && !Array.isArray(value) ? (value as Row) : {});
const id = (value: unknown) => (value === null || value === undefined ? "" : toText(value));
const key = (value: unknown) => (value === null || value === undefined || value === "" ? null : toText(value));
const texts = (value: unknown) => (Array.isArray(value) ? value.map(toText).filter(Boolean) : []);

export function toStep(raw: unknown): AutomationStep {
  const row = asRow(raw);
  const test = asRow(row.if);
  return {
    key: toText(row.key),
    type: toText(row.type),
    title: toText(row.title),
    tool: toText(row.tool),
    args: asRow(row.args),
    minutes: toNumber(row.minutes),
    condition: row.if ? { left: toText(test.left), op: toText(test.op), right: toText(test.right) } : null,
    then: key(row.then),
    else: key(row.else),
    message: toText(row.message),
    prompt: toText(row.prompt),
    employeeId: id(row.employee_id),
    connectionId: id(row.connection_id),
    method: toText(row.method).toUpperCase(),
    path: toText(row.path),
    next: key(row.next),
  };
}

export function toAutomation(raw: unknown): Automation {
  const row = asRow(raw);
  return {
    id: id(row.id),
    name: toText(row.name),
    description: toText(row.description),
    status: toText(row.status) || "draft",
    triggerType: toText(row.trigger_type),
    triggerLabel: toText(row.trigger_label),
    triggerConfig: asRow(row.trigger_config),
    summary: texts(row.summary),
    version: toNumber(row.version),
    runCount: toNumber(row.run_count),
    failuresCount: toNumber(row.failures_count),
    lastError: toText(row.last_error),
    lastRunAt: toUtcIso(row.last_run_at),
    nextRunAt: toUtcIso(row.next_run_at),
    createdAt: toUtcIso(row.created_at),
    steps: Array.isArray(row.steps) ? row.steps.map(toStep) : [],
    sourcePrompt: toText(row.source_prompt),
    webhookUrl: toText(row.webhook_url),
    runsThisWeek: toNumber(row.runs_this_week),
    failedThisWeek: toNumber(row.failed_this_week),
    lastResult: toText(row.last_result),
    lastResultAt: toUtcIso(row.last_result_at),
  };
}

export function toDetail(data: unknown): AutomationDetail {
  const body = asRow(data);
  const stats: Record<string, StepStat> = {};
  for (const [stepKey, raw] of Object.entries(asRow(body.step_stats))) {
    const stat = asRow(raw);
    stats[stepKey] = { runs: toNumber(stat.runs), failed: toNumber(stat.failed), skipped: toNumber(stat.skipped), lastError: toText(stat.last_error) };
  }
  const versions = Array.isArray(body.versions) ? body.versions.map(asRow) : [];
  return {
    automation: toAutomation(body.automation),
    stepStats: stats,
    versions: versions.map((row) => ({ version: toNumber(row.version), changeNote: toText(row.change_note), createdAt: toUtcIso(row.created_at) })),
  };
}

/** `{automation, questions}`; a 422 may carry `questions` alone, which are asked, not shown as an error. */
export function toBuildResult(data: unknown): BuildResult {
  const body = asRow(data);
  return { automation: body.automation ? toAutomation(body.automation) : null, questions: texts(body.questions) };
}
