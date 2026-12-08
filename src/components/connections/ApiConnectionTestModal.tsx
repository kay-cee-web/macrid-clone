"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { extractApiError } from "@/lib/api/errors";
import { testApiConnection } from "@/services/apiConnections";
import type { ApiConnection, ConnectionTestRequest, ConnectionTestResult } from "@/types/apiConnection";

type ApiConnectionTestModalProps = { connection: ApiConnection; onClose: () => void; onTested: () => void };

const show = (body: unknown) => (typeof body === "string" ? body : JSON.stringify(body, null, 2));

/** A real request with the saved credentials: the status code and the body, as the API answered. */
export function ApiConnectionTestModal({ connection, onClose, onTested }: ApiConnectionTestModalProps) {
  const [method, setMethod] = useState<NonNullable<ConnectionTestRequest["method"]>>("GET");
  const [path, setPath] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ConnectionTestResult | null>(null);
  const [failure, setFailure] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setRunning(true);
    setFailure("");
    try {
      setResult(await testApiConnection(connection.id, { method, path }));
    } catch (err) {
      setResult(null);
      setFailure(extractApiError(err, `Could not test ${connection.name}`));
    } finally {
      setRunning(false);
      // The row's last used and last error change with every test.
      onTested();
    }
  }

  const ok = result !== null && result.status !== null && result.status < 400;

  return (
    <Modal open onClose={onClose} title={`Test ${connection.name}`} description={connection.baseUrl} size="lg">
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <div className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
          <Field id="api-test-method" label="Method">
            <Select id="api-test-method" value={method} onChange={(e) => setMethod(e.target.value as "GET" | "POST")}>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </Select>
          </Field>
          <TextField
            id="api-test-path"
            label="Path (optional)"
            value={path}
            placeholder="/v1/me"
            onChange={(e) => setPath(e.target.value)}
          />
        </div>

        {failure && <Alert>{failure}</Alert>}
        {result && (
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {result.status !== null && <Pill tone={ok ? "good" : "bad"}>{result.status}</Pill>}
              {result.message && <span className="text-sm text-muted">{result.message}</span>}
            </div>
            {result.body !== null && (
              <pre className="max-h-72 overflow-auto rounded-xl bg-raised p-3 font-mono text-xs text-ink">{show(result.body)}</pre>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button type="submit" loading={running}>
            {result || failure ? "Run again" : "Run test"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
