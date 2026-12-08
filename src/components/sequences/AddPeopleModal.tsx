"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { parsePeople } from "@/lib/campaigns/people";
import { enrollInSequence } from "@/services/sequences";
import { fetchLists } from "@/services/lists";
import type { EnrollInput } from "@/types/sequence";
import { CustomerPicker } from "./CustomerPicker";

type Mode = "list" | "customers" | "paste";
const MODES: { value: Mode; label: string }[] = [
  { value: "list", label: "A list" },
  { value: "customers", label: "Customers" },
  { value: "paste", label: "Paste" },
];

type AddPeopleModalProps = { sequenceId: string; onClose: () => void; onAdded: () => void };

/** Put people on the sequence: a whole list, picked customers, or pasted addresses. */
export function AddPeopleModal({ sequenceId, onClose, onAdded }: AddPeopleModalProps) {
  const [mode, setMode] = useState<Mode>("list");
  const [listId, setListId] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [pasted, setPasted] = useState("");
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const lists = useAsync(fetchLists, [], "Could not load your lists");
  const parsed = parsePeople(pasted);

  const input: EnrollInput | null =
    mode === "list" ? (listId ? { list_id: Number(listId) } : null)
    : mode === "customers" ? (picked.size ? { lead_ids: [...picked].map(Number) } : null)
    : parsed.people.length ? { people: parsed.people } : null;

  const toggle = (id: string, on: boolean) =>
    setPicked((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  async function add() {
    if (!input) return;
    setSaving(true);
    setProblem("");
    try {
      const { added, skipped } = await enrollInSequence(sequenceId, input);
      console.log("✅ People added to the sequence", { sequenceId, added, skipped });
      toast.success(`${added.toLocaleString()} added${skipped ? `, ${skipped.toLocaleString()} skipped (already on it or unsubscribed)` : ""}.`);
      onAdded();
      onClose();
    } catch (err) {
      const message = extractApiError(err, "Could not add them to the sequence");
      setProblem(message);
      toast.error(message);
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} size="lg" title="Add people" description="Unsubscribed people are always left out."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={saving} disabled={!input} onClick={() => void add()}>Add to sequence</Button>
        </>
      }>
      <div className="grid gap-4">
        {problem && <Alert>{problem}</Alert>}
        <SegmentedControl label="Add from" value={mode} options={MODES} onChange={setMode} className="w-fit" />
        {mode === "list" && (
          <Field id="enroll-list" label="List" error={lists.error ?? undefined}>
            <Select id="enroll-list" value={listId} disabled={!lists.data} onChange={(e) => setListId(e.target.value)}>
              <option value="">{lists.data ? "Pick a list" : "Loading…"}</option>
              {lists.data?.map((list) => (
                <option key={list.id} value={list.id}>{list.name} ({list.contactsCount.toLocaleString()})</option>
              ))}
            </Select>
          </Field>
        )}
        {mode === "customers" && <CustomerPicker selected={picked} onToggle={toggle} />}
        {mode === "paste" && (
          <Field id="enroll-paste" label="People" hint={parsed.invalid.length ? `${parsed.invalid.length} line(s) without an email are left out.` : "One per line: email, or email and name."}>
            <Textarea id="enroll-paste" rows={8} value={pasted} onChange={(e) => setPasted(e.target.value)}
              placeholder={"ada@example.com, Ada Lovelace\ngrace@example.com"} className="font-mono" />
          </Field>
        )}
      </div>
    </Modal>
  );
}
