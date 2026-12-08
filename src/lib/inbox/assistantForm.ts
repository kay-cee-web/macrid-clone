import { DEFAULT_PRIORITY_LABEL, DEFAULT_REVIEW_LABEL } from "@/data/inbox";
import type {
  AssistantMailbox,
  AssistantPatch,
  CategoryPatch,
  InboxCategory,
  SmtpEncryption,
} from "@/types/inboxAssistant";

/**
 * The setup form for one mailbox, and the `PUT` it turns into. Only changed
 * fields are sent. The two label fields are names on the wire ("" = off) but
 * switches here, so turning one back on restores its saved name, or the
 * backend's default when there was none.
 */
export type FormCategory = InboxCategory & {
  /** Added in this form: its key is made from the label when it's saved. */
  isNew?: boolean;
};

export type AssistantForm = {
  about: string;
  tone: string;
  senderName: string;
  signature: string;
  applyLabels: boolean;
  saveDrafts: boolean;
  priorityLabel: boolean;
  reviewLabel: boolean;
  /** One address or domain per line. */
  skipSenders: string;
  categories: FormCategory[];
  /** Keys of the user's own categories taken out. */
  removed: string[];
  smtpHost: string;
  smtpPort: string;
  smtpEncryption: SmtpEncryption;
};

export function formFrom(mailbox: AssistantMailbox): AssistantForm {
  const { settings, smtp } = mailbox;
  return {
    about: settings.about,
    tone: settings.tone,
    senderName: settings.senderName,
    signature: settings.signature,
    applyLabels: settings.applyLabels,
    saveDrafts: settings.saveDrafts,
    priorityLabel: Boolean(settings.priorityLabel),
    reviewLabel: Boolean(settings.reviewLabel),
    skipSenders: settings.skipSenders.join("\n"),
    categories: settings.categories,
    removed: [],
    smtpHost: smtp?.host ?? "",
    smtpPort: smtp?.port ? String(smtp.port) : "",
    smtpEncryption: smtp?.encryption ?? "ssl",
  };
}

export const sendersFrom = (text: string) => [...new Set(text.split(/[\n,]+/).map((line) => line.trim()).filter(Boolean))];

/** "Press & media" → "press_media", made unique against the keys already used. */
export function keyFor(label: string, taken: Set<string>): string {
  const base = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "category";
  let key = base;
  for (let n = 2; taken.has(key); n += 1) key = `${base}_${n}`;
  return key;
}

function categoryChanges(before: InboxCategory | undefined, after: FormCategory): CategoryPatch | null {
  const full: CategoryPatch = {
    label: after.label.trim(),
    about: after.about.trim(),
    enabled: after.enabled,
    draft: after.draft,
    auto_send: after.autoSend,
  };
  if (!before || after.isNew) return full;
  const patch: CategoryPatch = {};
  if (full.label !== before.label) patch.label = full.label;
  if (full.about !== before.about) patch.about = full.about;
  if (after.enabled !== before.enabled) patch.enabled = after.enabled;
  if (after.draft !== before.draft) patch.draft = after.draft;
  if (after.autoSend !== before.autoSend) patch.auto_send = after.autoSend;
  return Object.keys(patch).length ? patch : null;
}

function categoriesPatch(saved: InboxCategory[], form: AssistantForm) {
  const byKey = new Map(saved.map((category) => [category.key, category]));
  const taken = new Set(saved.map((category) => category.key));
  const patch: Record<string, CategoryPatch> = {};
  for (const category of form.categories) {
    const changes = categoryChanges(byKey.get(category.key), category);
    if (!changes) continue;
    const key = category.isNew ? keyFor(category.label, taken) : category.key;
    taken.add(key);
    patch[key] = changes;
  }
  for (const key of form.removed) patch[key] = { remove: true };
  return Object.keys(patch).length ? patch : undefined;
}

/** What changed between the saved mailbox and the form; `{}` when nothing did. */
export function patchFrom(mailbox: AssistantMailbox, form: AssistantForm): AssistantPatch {
  const saved = mailbox.settings;
  const before = formFrom(mailbox);
  const patch: AssistantPatch = {};
  if (form.about.trim() !== before.about) patch.about = form.about.trim();
  if (form.tone !== before.tone) patch.tone = form.tone;
  if (form.senderName.trim() !== before.senderName) patch.sender_name = form.senderName.trim();
  if (form.signature !== before.signature) patch.signature = form.signature;
  if (form.applyLabels !== before.applyLabels) patch.apply_labels = form.applyLabels;
  if (form.saveDrafts !== before.saveDrafts) patch.save_drafts = form.saveDrafts;
  if (form.priorityLabel !== before.priorityLabel) {
    patch.priority_label = form.priorityLabel ? saved.priorityLabel || DEFAULT_PRIORITY_LABEL : "";
  }
  if (form.reviewLabel !== before.reviewLabel) {
    patch.review_label = form.reviewLabel ? saved.reviewLabel || DEFAULT_REVIEW_LABEL : "";
  }
  const senders = sendersFrom(form.skipSenders);
  if (senders.join("\n") !== saved.skipSenders.join("\n")) patch.skip_senders = senders;
  const categories = categoriesPatch(saved.categories, form);
  if (categories) patch.categories = categories;
  // The SMTP server goes as one: a host without its port and encryption is no server.
  const host = form.smtpHost.trim();
  const port = form.smtpPort.trim();
  if (host !== before.smtpHost || port !== before.smtpPort || form.smtpEncryption !== before.smtpEncryption) {
    Object.assign(patch, { smtp_host: host, smtp_port: port ? Number(port) : null, smtp_encryption: form.smtpEncryption });
  }
  return patch;
}

/** Problems the backend would refuse anyway, caught before the round trip. */
export function formProblems(form: AssistantForm): Record<string, string> {
  const problems: Record<string, string> = {};
  form.categories.forEach((category, index) => {
    if (!category.label.trim()) problems[`category-${index}`] = "Name it.";
  });
  const port = form.smtpPort.trim();
  if (port && !/^\d{1,5}$/.test(port)) problems.smtpPort = "A number, like 465.";
  if (port && !form.smtpHost.trim()) problems.smtpHost = "Enter the SMTP host.";
  return problems;
}
