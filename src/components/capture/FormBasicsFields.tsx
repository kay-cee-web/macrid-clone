"use client";

import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { captureKind } from "@/data/campaigns";
import type { CaptureFormValues } from "@/lib/campaigns/captureForm";
import type { RecordList } from "@/types/records";

type FormBasicsFieldsProps = {
  values: CaptureFormValues;
  errors: Record<string, string>;
  kinds: string[];
  lists: RecordList[] | null;
  /** Editing: the saved list stays; "make a new list" is for new forms only. */
  editing: boolean;
  set: <K extends keyof CaptureFormValues>(key: K, value: CaptureFormValues[K]) => void;
};

/** Name, kind, the list customers land on, and who counts as a good one. */
export function FormBasicsFields({ values, errors, kinds, lists, editing, set }: FormBasicsFieldsProps) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="form-name"
          label="Name"
          value={values.name}
          error={errors.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Website contact form"
        />
        <Field id="form-kind" label="Kind">
          <Select id="form-kind" value={values.kind} onChange={(e) => set("kind", e.target.value)}>
            {kinds.map((kind) => (
              <option key={kind} value={kind}>
                {captureKind(kind).label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field id="form-list" label="List" error={errors.list_id}>
        <Select id="form-list" value={values.listId} disabled={!lists} onChange={(e) => set("listId", e.target.value)}>
          {(!editing || !values.listId) && <option value="">{lists ? "Make a new list" : "Loading…"}</option>}
          {lists?.map((list) => (
            <option key={list.id} value={list.id}>
              {list.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="form-about" label="Who is a good customer" hint="Used to score each one High, Medium or Low.">
        <Textarea
          id="form-about"
          rows={3}
          value={values.about}
          onChange={(e) => set("about", e.target.value)}
          placeholder="Dental clinics in Texas with 3+ chairs, ready to start this quarter."
        />
      </Field>
    </>
  );
}
