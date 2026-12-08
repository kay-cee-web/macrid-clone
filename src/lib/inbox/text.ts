import { PLACEHOLDER } from "@/data/inbox";

const LOOKS_LIKE_HTML = /<\/?[a-z][^>]*>/i;

/**
 * An email body as text. IMAP can hand back HTML, and it is never rendered as
 * HTML here: a DOMParser document is inert (no scripts, no image loads), so it
 * only lends its `textContent`, with block ends turned into line breaks first.
 */
export function plainText(body: string): string {
  if (!LOOKS_LIKE_HTML.test(body) || typeof DOMParser === "undefined") return body;
  const html = body
    .replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, "\n");
  const text = new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";
  return text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Each distinct [placeholder] left in the texts, in order of appearance. */
export function placeholdersIn(...texts: string[]): string[] {
  return [...new Set(texts.flatMap((text) => text.match(PLACEHOLDER) ?? []))];
}
