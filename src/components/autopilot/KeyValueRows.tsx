/**
 * A step's input or output as readable rows, never raw JSON (handoff
 * 2026-12-07): keys in words, plain values as text, lists of plain values
 * joined, and anything nested as its own indented rows, three levels deep.
 */
const MAX_DEPTH = 3;

const words = (key: string) => key.replace(/[_.]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const isPlain = (value: unknown) => value === null || value === undefined || ["string", "number", "boolean"].includes(typeof value);

function plainText(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function Value({ value, depth }: { value: unknown; depth: number }) {
  if (isPlain(value)) return <span className="whitespace-pre-wrap break-words">{plainText(value)}</span>;
  if (Array.isArray(value) && value.every(isPlain)) return <span className="break-words">{value.length ? value.map(plainText).join(", ") : "—"}</span>;
  if (depth >= MAX_DEPTH) return <span className="text-faint">…</span>;
  return <KeyValueRows value={value} depth={depth + 1} />;
}

export function KeyValueRows({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (isPlain(value)) return <p className="text-sm text-ink">{plainText(value)}</p>;
  const entries = Array.isArray(value) ? value.map((item, index) => [`${index + 1}`, item] as const) : Object.entries(value as Record<string, unknown>);
  if (!entries.length) return <p className="text-sm text-faint">Nothing</p>;

  return (
    <dl className={depth ? "grid gap-1.5 border-l border-line pl-3" : "grid gap-1.5"}>
      {entries.map(([key, item]) => (
        <div key={key} className="grid gap-x-4 gap-y-0.5 text-sm sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)]">
          <dt className="text-muted">{words(key)}</dt>
          <dd className="min-w-0 text-ink">
            <Value value={item} depth={depth} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
