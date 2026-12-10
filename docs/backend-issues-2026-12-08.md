# Backend issues found in the Dec 6–7 handoff test

Dec 8, 2026 · Found during a full end-to-end run of the Dec 6–7 routes on `api.dexisphere.com` (test account, user 102).

| # | Issue | Route | Severity |
| --- | --- | --- | --- |
| 1 | Debug mode is on in production: stack traces are returned | `GET /value` | High (security) |
| 2 | Automation builder writes a category's label instead of its key | `POST /automations/draft` | High |
| 3 | AI-drafted sequence picks the wrong sender mailbox | `POST /sequences/draft` | Medium |
| 4 | Scheduled mailings can still be edited | `PUT /mailings/{id}` | Medium |
| 5 | A mailbox login failure is sent as a "needs review" notification | notification `inbox_needs_review` | Low |
| 6 | `notes` is ignored on create | `POST /automation-connections` | Low |
| 7 | Employee report counts miss unscored captures | `POST /employees/{id}/shift` | Low |
| 8 | Pausing an automation is slow | `POST /automations/{id}/pause` | Low |
| 9 | Weekly schedules read "Mons 9:00" | `GET /schedules`, `GET /agents` | Low |
| 10 | Role start message lower-cases the first day | `POST /workbench/roles/{role}/start` | Low |
| 11 | Resume message shows a raw UTC time | `POST /schedules/{kind}/{id}/resume` | Low |
| 12 | Every chat turn fails: no AI provider works | `POST /agents/{id}/chat` | High (outage) |
| 13 | The inbox assistant hasn't run since Dec 8 | `POST /inbox-assistant/{id}/run` | High |

Issues 9–13 were found on Dec 10, while building and testing handoff v2.

## 1. Debug mode is on in production

**Request:** `GET /api/dexisphere-userend/value?from=2026-12-01&to=bad`

**Response:** `500`, with the full trace in the body:

```json
{
  "message": "Could not parse 'bad': Failed to parse time string (bad) at position 0 (b): The timezone could not be found in the database",
  "exception": "Carbon\\Exceptions\\InvalidFormatException",
  "file": "/home/weviy/api.dexisphere.com/dexisphereApp/vendor/nesbot/carbon/src/Carbon/Traits/Creator.php",
  "line": 194,
  "trace": [ … ]
}
```

**Fix:**
- Set `APP_DEBUG=false` in production. Any unhandled error currently exposes server paths and code.
- Validate `from` and `to` as `date_format:Y-m-d`, so a bad value gets a 422 instead of a 500.

## 2. The automation builder uses the category label, not the key

**Request:** `POST /automations/draft` with this prompt:

> "When the inbox assistant sorts an email as Sales, Demo requests or Partnerships with high priority…"

The mailbox has a custom category with key `demo_requests` and label "Demo requests".

**Response:** the saved trigger config was:

```json
{ "categories": ["sales", "partnerships", "demo requests"], "priorities": ["high"], "mailbox_id": 1 }
```

`"demo requests"` matches no category key, so the automation never fires for that category.

**Fix:** map the categories the builder picks to the mailbox's category keys, and reject any value that isn't a key. A `revise` message spelling out `demo_requests` corrected it, but users won't know to do that.

## 3. The AI-drafted sequence picks the wrong sender

**Request:** `POST /sequences/draft {goal, steps: 3}`, sent without a sender.

**Response:** `sender_mailbox_id: 2`. The account has two mailboxes:
- Mailbox 1 is the business inbox.
- Mailbox 2 is someone's personal address, and `/senders` lists it first.

**Expected:** leave the sender empty (for the UI to ask), or use a clear default such as the first mailbox connected. The draft shouldn't silently send as whichever mailbox comes first in the list.

## 4. Scheduled mailings can still be edited

**Request:**
1. `POST /mailings/3/send {at: <6 days ahead>}` set the status to `scheduled`.
2. `PUT /mailings/3 {subject: "edit while scheduled"}`.

**Response:** `200` with the subject changed, while the status stayed `scheduled`.

**Expected:** a `422`. The handoff says mailings can be edited and deleted only while `draft`.

`DELETE` was also accepted on the mailing after it was cancelled. That's fine, but confirm it's intended.

## 5. A mailbox login failure is sent as a "needs review" notification

The notification "The inbox assistant cannot reach denzy.netsprin@gmail.com — The server rejected that username or password…" arrived with event `inbox_needs_review`.

**Expected:** an event of its own (for example `inbox_connection_failed`). Otherwise users can't turn off "an email needs your review" without also losing login-failure alerts.

## 6. `notes` is ignored on create

**Request:** `POST /automation-connections {name, base_url, auth_type: "none", notes: "…"}`

**Response:** `201` with `"notes": null`.

If notes are meant to come only from `docs_url`, say so in the handoff. If not, save the value sent.

## 7. The employee report misses unscored captures

The Data Analyst's shift (`POST /employees/2/shift`) reported "Demo requests: 0 new requests from the website form". A capture from that form already existed, with status `new` because it hadn't been scored yet.

Two more things on this route:
- **Capture scoring took about 2–3 minutes.** The handoff says "within a minute".
- **The response had `delivered: false`.** Nothing says why or how to fix it. Return the reason, for example "No WhatsApp, Telegram or Slack connected for reports".

## 8. Pausing an automation is slow

`POST /automations/29/pause` took **15 seconds**; `activate` took about 3 seconds.

## 9. Weekly schedules read "Mons 9:00"

A schedule that runs on Mondays only is worded with an extra "s".

**Request:** `GET /schedules`

**Response (excerpt):**

```json
{ "kind": "automation", "id": 30, "agent_name": "Reese", "when": "Mons 9:00" }
```

The same text appears as `ongoing.summary` on `GET /agents` (`{"count": 1, "summary": "Mons 9:00"}`) and in `when` on `GET /agents/{id}/automations`. Rows for several days are fine ("Mon, Wed, Fri 9:00").

**Expected:** "Mon 9:00" (or "Mondays 9:00").

## 10. The role start message lower-cases the first day

**Request:** `POST /workbench/roles/data_analyst/start {"name": "Michael", "schedule": {"days": [1, 3, 5], "hour": 9, "minute": 0}}`

**Response:** `201`, with `"message": "Michael is set up and starts mon, Wed, Fri 9:00."`

The `summary` in the same response is right: "Mon, Wed, Fri 9:00".

**Expected:** "starts Mon, Wed, Fri 9:00". The frontend shows this message as written.

## 11. The resume message shows a raw UTC time

**Request:** `POST /schedules/automation/31/resume`

**Response:** `{"status": true, "message": "Running again. Next: 2026-12-11 09:00:00."}`

The time is UTC with no zone, so a user in Lagos reads 09:00 when the run is at 10:00 their time.

**Expected:** a short message without the time, such as "Running again.", or the time in the user's own zone, written like `when`.

## 12. Every chat turn fails: no AI provider works

**Request:** `POST /agents/96/chat {"message": "Every Monday at 8, email me last week's sales."}`

**Response:** `500`

```json
{
  "status": false,
  "message": "Failed to process request",
  "error": "AI chat failed — Openai: OpenAI 429: {\"error\": {\"message\": \"You have no credits remaining. Add credits to continue using the API at https://platform.openai.com/settings/organization/billing/.\", \"type\": \"insufficient_quota\" … | Ariziy: cURL error 60: SSL certificate problem: certificate has expired … for https://direct.ariziy.com/v1/chat"
}
```

Two faults at once:
- The OpenAI account has **no credits**.
- The Ariziy fallback's **SSL certificate has expired** (`direct.ariziy.com`).

Nothing that needs the AI works until one of them is fixed: chat, building automations in chat, role routines, inbox sorting and drafts, capture scoring and AI drafts.

Seen on a form too: a submission to form 3 (`POST /capture/{token}`, Dec 10) saved the customer (customer 18345) but came back from `GET /captures?source_id=3` as `"status": "failed"`, `"score": null`, `"reply_id": null`, with the same `"error": "AI chat failed — Openai: OpenAI 429 … | Ariziy: cURL error 60 …"`. No reply was drafted, so nothing reached Briefing.

## 13. The inbox assistant hasn't run since Dec 8

**Request:** `POST /inbox-assistant/1/run`

**Response:** `200 {"status": true, "message": "Checking denzy.netsprin@gmail.com now. New email shows up here within a minute."}`

**Then:** `GET /inbox-assistant` still shows mailbox 1 with `last_run_at: "2026-12-08T23:07:52+00:00"` and `last_error: "empty response"`, minutes later. The assistant is enabled, so its schedule should have run many times since.

**Expected:** a run that updates `last_run_at`, and a `last_error` that says what failed. "empty response" doesn't. It's likely the AI outage (issue 12); confirm once that's fixed.

## Working as expected (no action needed)

- A form capture from an address that's already a customer → `status: "duplicate"` (form 3, Dec 10).
- `POST /employees` for a role whose app isn't connected → `422 {"status":false,"message":"A Social Media Manager works through things this account has not set up yet: …","missing":[…]}`.
- `GET /notifications?group=<unknown>` → `422 "The selected group is invalid."` The valid groups are payments, customers, campaigns, autopilot, inbox and agent.
- Every other route in the handoff returned 2xx and did what the doc says (132 calls). This covered:
  - inbox triage and redraft
  - a form capture through scoring, the drafted reply and approval
  - sequence draft, activate, enroll, pause and stop
  - a newsletter signup, AI issue, test and send
  - automation draft, revise, test, activate, pause and replay
  - Value, Fixes and Suggestions
  - an employee hire and a shift
  - notifications
