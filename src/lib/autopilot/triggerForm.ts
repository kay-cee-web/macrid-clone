import { toText } from "@/lib/api/pick";

/**
 * The two email triggers as forms (handoff 2026-12-07). Nothing writes
 * `trigger_config` directly — `/automations/draft` ignores it (probed
 * 2026-12-08) — so a change goes in as a plain-language revision, which the
 * builder turns into config like any other request.
 */
export type EmailTriggerForm = {
  /** "" = every connected mailbox. */
  mailboxId: string;
  /** email.received */
  fromContains: string;
  subjectContains: string;
  /** email.sorted */
  categories: string[];
  priorities: string[];
  /** "" = either, "yes" / "no" = only those that do / don't. */
  needsReview: "" | "yes" | "no";
};

export const EMAIL_TRIGGERS = ["email.received", "email.sorted"];

const list = (value: unknown) => (Array.isArray(value) ? value.map((item) => toText(item).toLowerCase()).filter(Boolean) : []);

export function triggerFormFrom(config: Record<string, unknown>): EmailTriggerForm {
  const review = config.needs_review;
  return {
    mailboxId: config.mailbox_id === null || config.mailbox_id === undefined ? "" : toText(config.mailbox_id),
    fromContains: toText(config.from_contains),
    subjectContains: toText(config.subject_contains),
    categories: list(config.categories),
    priorities: list(config.priorities),
    needsReview: review === true || review === 1 ? "yes" : review === false || review === 0 ? "no" : "",
  };
}

const quoted = (text: string) => `"${text.replace(/"/g, "'")}"`;
const either = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} or ${items.at(-1)}` : items[0] ?? "");

/** The revision the form sends, e.g. `Change the trigger to: emails arriving in a@b.com, with "invoice" in the subject.` */
export function triggerSentence(type: string, form: EmailTriggerForm, names: { mailbox?: string; categories?: Map<string, string> }): string {
  const where = names.mailbox ? ` in ${names.mailbox}` : " in any connected mailbox";
  if (type === "email.received") {
    const parts = [
      `emails arriving${where}`,
      form.fromContains.trim() && `from an address containing ${quoted(form.fromContains.trim())}`,
      form.subjectContains.trim() && `with ${quoted(form.subjectContains.trim())} in the subject`,
    ];
    return `Change the trigger to: ${parts.filter(Boolean).join(", ")}.`;
  }
  const categories = form.categories.map((key) => names.categories?.get(key) ?? key);
  const parts = [
    `emails the inbox assistant sorts${where}`,
    categories.length && `sorted as ${either(categories)}`,
    form.priorities.length && `with ${either(form.priorities)} priority`,
    form.needsReview === "yes" && "only ones that need review",
    form.needsReview === "no" && "only ones that don't need review",
  ];
  return `Change the trigger to: ${parts.filter(Boolean).join(", ")}.`;
}
