"use client";

import { ConnectorActions } from "@/components/plugins/ConnectorActions";
import { WorkspaceConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { SwitchField } from "@/components/ui/SwitchField";
import { CONNECTORS_BY_KEY } from "@/data/connectors";
import { SCORES, scoreLabel } from "@/data/campaigns";
import { useWorkspaceConnections } from "@/hooks/useWorkspaceSetup";
import type { CaptureFormValues } from "@/lib/campaigns/captureForm";
import type { Sequence } from "@/types/sequence";

type FormFollowUpFieldsProps = {
  values: CaptureFormValues;
  errors: Record<string, string>;
  sequences: Sequence[] | null;
  set: <K extends keyof CaptureFormValues>(key: K, value: CaptureFormValues[K]) => void;
};

const SHEETS = CONNECTORS_BY_KEY.sheets;

/** What happens next: a follow-up sequence for the warm ones, and a Google Sheet log. */
export function FormFollowUpFields({ values, errors, sequences, set }: FormFollowUpFieldsProps) {
  const status = useWorkspaceConnections()?.state[SHEETS.key]?.status;
  // Unknown counts as connected: the switch is never blocked on a read that hasn't come back.
  const sheetsOff = status !== undefined && status !== "connected";

  const toggleScore = (score: string, on: boolean) =>
    set("scores", on ? [...values.scores, score] : values.scores.filter((s) => s !== score));

  return (
    <>
      <Field id="form-sequence" label="Follow-up sequence" hint="Starts no sooner than 2 days after the first reply.">
        <Select id="form-sequence" value={values.sequenceId} disabled={!sequences} onChange={(e) => set("sequenceId", e.target.value)}>
          <option value="">None</option>
          {sequences?.map((sequence) => (
            <option key={sequence.id} value={sequence.id}>
              {sequence.name}
            </option>
          ))}
        </Select>
      </Field>
      {values.sequenceId && (
        <fieldset className="grid gap-2">
          <legend className="pb-1 text-sm font-medium text-ink">For customers scored</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {SCORES.map((score) => (
              <Checkbox
                key={score}
                id={`form-score-${score}`}
                label={scoreLabel(score).label}
                checked={values.scores.includes(score)}
                onChange={(e) => toggleScore(score, e.target.checked)}
              />
            ))}
          </div>
          {errors.scores && <p className="text-xs text-bad">{errors.scores}</p>}
        </fieldset>
      )}
      <SwitchField
        id="form-sheet"
        label="Log to Google Sheets"
        hint={sheetsOff ? "Connect Google Sheets first." : "One row per submission."}
        checked={values.sheetEnabled}
        disabled={sheetsOff && !values.sheetEnabled}
        onChange={(on) => set("sheetEnabled", on)}
      />
      {sheetsOff && SHEETS && (
        <WorkspaceConnectorFlows>
          <div className="-mt-1 flex justify-end">
            <ConnectorActions connector={SHEETS} compact />
          </div>
        </WorkspaceConnectorFlows>
      )}
    </>
  );
}
