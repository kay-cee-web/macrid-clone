# Backend issues

Dec 10, 2026 · `api.dexisphere.com/api/dexisphere-userend`, test account (user 102).

| # | Route | Problem |
| --- | --- | --- |
| 1 | `POST /agents/{id}/chat` | 500 on every turn: no AI provider works |
| 2 | `POST /capture/{token}` | Capture fails on the same AI error |
| 3 | `POST /inbox-assistant/{id}/run` | Says it's checking, but never runs |
| 4 | `POST /sequences/draft` | Picks the wrong sender mailbox |
| 5 | `PUT /mailings/{id}` | Edits a scheduled mailing |
| 6 | `GET /schedules`, `GET /agents` | "Mons 9:00" |
| 7 | `POST /workbench/roles/{role}/start` | "starts mon, Wed, Fri" |
| 8 | `POST /schedules/{kind}/{id}/resume` | Raw UTC time in the message |

## 1. `POST /agents/{id}/chat`

**Request:** `POST /agents/96/chat {"message": "Every Monday at 8, email me last week's sales."}`

**Response:** `500`

```json
{
  "status": false,
  "message": "Failed to process request",
  "error": "AI chat failed — Openai: OpenAI 429: {\"error\": {\"message\": \"You have no credits remaining. Add credits to continue using the API at https://platform.openai.com/settings/organization/billing/.\", \"type\": \"insufficient_quota\", \"param\": null,... | Ariziy: cURL error 60: SSL certificate problem: certificate has expired (see https://curl.haxx.se/libcurl/c/libcurl-errors.html) for https://direct.ariziy.com/v1/chat"
}
```

OpenAI has no credits, and the `direct.ariziy.com` SSL certificate has expired.

## 2. `POST /capture/{token}`

**Request:** a submission to form 3 from `lucas.dexisphere+demo1210@gmail.com`.

**Response:** `200 {"ok": true}`. Then `GET /captures?source_id=3` shows it failed:

```json
{
  "id": 4,
  "lead_id": 18345,
  "score": null,
  "status": "failed",
  "reply_id": null,
  "error": "AI chat failed — Openai: OpenAI 429: {\"error\": {\"message\": \"You have no credits remaining. …\", \"type\": \"insufficient_quota\", … | Ariziy: cURL error 60: SSL certificate problem: certificate has expired … for https://direct.ariziy.com/v1/chat"
}
```

## 3. `POST /inbox-assistant/{id}/run`

**Request:** `POST /inbox-assistant/1/run`

**Response:** `200`

```json
{ "status": true, "message": "Checking denzy.netsprin@gmail.com now. New email shows up here within a minute." }
```

Minutes later, `GET /inbox-assistant` still shows mailbox 1 unchanged:

```json
{ "mailbox_id": 1, "last_run_at": "2026-12-08T23:07:52+00:00", "last_error": "empty response" }
```

It hasn't run since Dec 8, though the assistant is on.

## 4. `POST /sequences/draft`

**Request:** `POST /sequences/draft {goal, steps: 3}`, with no sender.

**Response:** the draft comes back with `"sender_mailbox_id": 2`, the account's personal mailbox (listed first by `/senders`), not mailbox 1, the business inbox.

**Expected:** no sender (so the user picks one), or a clear default.

## 5. `PUT /mailings/{id}`

**Request:**
1. `POST /mailings/3/send {"at": "<6 days ahead>"}` → status `scheduled`.
2. `PUT /mailings/3 {"subject": "edit while scheduled"}`.

**Response:** `200`, subject changed, status still `scheduled`.

**Expected:** `422`. The handoff says mailings are editable only while `draft`.

## 6. `GET /schedules`, `GET /agents`

**Request:** `GET /schedules`

**Response:**

```json
{ "kind": "automation", "id": 30, "agent_name": "Reese", "when": "Mons 9:00" }
```

Same in `GET /agents` (`"ongoing": {"count": 1, "summary": "Mons 9:00"}`) and `GET /agents/{id}/automations` (`when`). Only single-day schedules; several days read fine ("Mon, Wed, Fri 9:00").

**Expected:** "Mon 9:00".

## 7. `POST /workbench/roles/{role}/start`

**Request:** `POST /workbench/roles/data_analyst/start {"name": "Michael", "schedule": {"days": [1, 3, 5], "hour": 9, "minute": 0}}`

**Response:** `201`

```json
{ "message": "Michael is set up and starts mon, Wed, Fri 9:00.", "agent": { "id": 96, "summary": "Mon, Wed, Fri 9:00" } }
```

**Expected:** "starts Mon, Wed, Fri 9:00".

## 8. `POST /schedules/{kind}/{id}/resume`

**Request:** `POST /schedules/automation/31/resume`

**Response:** `200`

```json
{ "status": true, "message": "Running again. Next: 2026-12-11 09:00:00." }
```

The time is UTC with no zone, so users outside UTC read the wrong time.

**Expected:** "Running again.", or the time in the user's zone.
