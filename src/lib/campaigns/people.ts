/**
 * People pasted into "Add people": one per line, as "email", "email, name",
 * "name, email" or "Name <email>". Lines without an address come back as
 * `invalid` so the dialog can say which.
 */
const EMAIL = /[^\s<>,;"]+@[^\s<>,;"]+\.[^\s<>,;"]+/;

export type PastedPeople = { people: { email: string; name?: string }[]; invalid: string[] };

export function parsePeople(text: string): PastedPeople {
  const seen = new Set<string>();
  const result: PastedPeople = { people: [], invalid: [] };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const email = line.match(EMAIL)?.[0];
    if (!email) {
      result.invalid.push(line);
      continue;
    }
    const key = email.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const name = line.replace(email, "").replace(/[<>,;"]/g, " ").replace(/\s+/g, " ").trim();
    result.people.push(name ? { email, name } : { email });
  }
  return result;
}
