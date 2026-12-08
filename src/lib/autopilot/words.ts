import type { AutomationStep } from "@/types/autopilot";

/**
 * Steps and templates in words, per the handoff's flow-chart table: a box with
 * no title says what it does ("Send email", "Wait 2 hours", "If sender's email
 * contains acme"), and `{{trigger.email}}` reads "customer's email".
 */
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const spaced = (text: string) => text.replace(/[_.]+/g, " ").trim();

/** send_email → "Send email". */
export const toolWords = (tool: string) => capitalize(spaced(tool)) || "Run a tool";

/** 45 → "45 minutes", 120 → "2 hours", 2880 → "2 days". */
export function minutesWords(minutes: number): string {
  const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;
  if (minutes >= 1440 && minutes % 1440 === 0) return plural(minutes / 1440, "day");
  if (minutes >= 60 && minutes % 60 === 0) return plural(minutes / 60, "hour");
  return plural(minutes, "minute");
}

/** The trigger fields people know by another name. */
const TRIGGER_FIELDS: Record<string, string> = {
  email: "customer's email",
  customer_email: "customer's email",
  from_email: "sender's email",
  from: "sender",
  from_name: "sender's name",
  name: "their name",
  first_name: "their first name",
  subject: "the subject",
  preview: "the email text",
  amount: "the amount",
};

/** "trigger.from_email" → "sender's email"; "steps.s3.results.0.id" → "step s3's result". */
export function templateLabel(path: string): string {
  const parts = path.trim().split(".");
  if (parts[0] === "trigger") {
    const field = parts.slice(1).join(".");
    return TRIGGER_FIELDS[field] ?? (spaced(field) || "the trigger");
  }
  if (parts[0] === "steps" && parts[1]) return `step ${parts[1]}'s result`;
  return spaced(path);
}

/** A string cut into plain text and `{{template}}` pieces, for drawing templates as chips. */
export function templateParts(text: string): { text: string; template: boolean }[] {
  return text
    .split(/(\{\{[^}]+\}\})/)
    .filter(Boolean)
    .map((piece) => {
      const match = piece.match(/^\{\{([^}]+)\}\}$/);
      return match ? { text: templateLabel(match[1]), template: true } : { text: piece, template: false };
    });
}

const OPS: Record<string, string> = {
  equals: "is",
  eq: "is",
  not_equals: "isn't",
  neq: "isn't",
  contains: "contains",
  not_contains: "doesn't contain",
  exists: "is set",
  not_exists: "is empty",
  empty: "is empty",
  gt: "is more than",
  gte: "is at least",
  lt: "is less than",
  lte: "is at most",
  starts_with: "starts with",
  ends_with: "ends with",
};

/** "If {{trigger.from_email}} contains acme", templates left in place for chips. */
export function conditionWords(condition: AutomationStep["condition"]): string {
  if (!condition) return "If";
  const op = OPS[condition.op] ?? spaced(condition.op);
  return ["If", condition.left, op, condition.right].filter(Boolean).join(" ");
}

const firstLine = (text: string) => text.split(/\r?\n/)[0]?.trim() ?? "";

type Names = { connections?: Map<string, string>; employees?: Map<string, string> };

/** The box's own words when the step has no title. */
export function stepWords(step: AutomationStep, names: Names = {}): string {
  switch (step.type) {
    case "tool":
      return toolWords(step.tool);
    case "wait":
      return `Wait ${minutesWords(step.minutes)}`;
    case "condition":
      return conditionWords(step.condition);
    case "notify":
      return `Tell me: ${firstLine(step.message)}`;
    case "ask_agent": {
      const employee = step.employeeId ? names.employees?.get(step.employeeId) : "";
      return `${employee ? `Ask ${employee}` : "Ask the agent"}: ${firstLine(step.prompt)}`;
    }
    case "http": {
      const connection = names.connections?.get(step.connectionId);
      return [`${step.method || "GET"} ${step.path}`, connection].filter(Boolean).join(" · ");
    }
    case "stop":
      return "Stop";
    default:
      return capitalize(spaced(step.type));
  }
}
