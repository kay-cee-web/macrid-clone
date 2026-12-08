import { templateParts } from "@/lib/autopilot/words";

/** Text with `{{trigger.email}}`-style templates shown as small chips ("customer's email"), never raw braces. */
export function TemplateText({ text }: { text: string }) {
  return (
    <>
      {templateParts(text).map((part, index) =>
        part.template ? (
          <span key={index} className="mx-0.5 inline-block rounded bg-accent-soft px-1 align-baseline font-mono text-[11px] leading-4 text-accent">
            {part.text}
          </span>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}
