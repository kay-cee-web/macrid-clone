# Frontend Handoff — Everything Built Dec 6–7, 2026

Dec 7, 2026 · @dev

## Start here

Everything in this doc is live on the servers and tested. The backend is done; what's missing is the screens. Build from this doc alone: every screen, every route, every field name is here, and it matches the running code.

**What was built (Dec 6–7):**

- **Dexisphere Autopilot**: automations built from plain English, runs, fixes, value, AI employees (15 roles), API connections, suggestions, an email trigger and an http step.
- **One-click connect** from Dexisphere to Creativeklux, Woxelo and Ebunode (like Google connectors). The other app's AI work is paid with Dexisphere tokens; that app's plan limits still apply; a free account there is enough.
- **Notifications**: bell, email and chat, with per-event settings.
- **Inbox assistant**: sorts every new email, sets priority, writes a summary, adds Gmail labels, saves reply drafts to Gmail Drafts, flags Needs Review, and auto-sends for the categories the user picks.
- **Customers & campaigns**: form capture (Google Forms, Typeform, Tally, Jotform, website, webhook), AI scoring, reply approval queue, follow-up sequences, newsletters and one-sends, Google Sheets logging.
- **Creativeklux, Woxelo, Ebunode**: each needs a /connect/dexisphere consent page and an API keys screen.

**Who builds what:**

| Team | Screens |
| --- | --- |
| Dexisphere (app.dexisphere.com) | Sidebar, Automations, Employees, Connections, Suggestions, Notifications, Inbox, Customers & campaigns |
| Creativeklux (app.creativeklux.com) | /connect/dexisphere, Settings › API keys |
| Woxelo (app.woxelo.com) | /connect/dexisphere, Autopilot › API keys tab |
| Ebunode (app.ebunode.com) | /connect/dexisphere, Ultragent › API keys tab |

**Base URLs:**

| App | Base URL |
| --- | --- |
| Dexisphere | https://api.dexisphere.com/api/dexisphere-userend |
| Creativeklux | https://api.creativeklux.com/api/creativeklux-userend |
| Woxelo | https://api.woxelo.com/api/woxelo-userend |
| Ebunode | https://api.ebunode.com/api/ebunode-userend |

**Rules for every screen:**

- Auth: the same Sanctum token each app already uses, `Authorization: Bearer <token>`. Never send a user or account id; the backend scopes everything to the signed-in user.
- Every response has `status` (true or false). On false, show `message` exactly as written: it is meant for the end user. 404 = not found, 422 = a rule or input problem.
- Lists come back newest first. Paginated lists are either a Laravel paginator (`data`, `current_page`, `last_page`, `per_page`, `total`) or `{items, page, last_page, total}`; each section says which.
- Dates are `YYYY-MM-DD HH:MM:SS` in UTC. Show them in the user's timezone.
- Money is US dollars with two decimals.
- Always "customer", never "lead", in every label, empty state and toast.
- Slow AI calls (5–60 seconds) are marked in each section. Show a working state, keep the button disabled, and never retry automatically: each try costs tokens.

**Tokens:** 4,000 Dexisphere tokens = US$1. Usage from connected apps is converted at that rate. Building or changing an automation costs 10 tokens; each real step that acts costs 1; tests are free. Each email the inbox assistant handles costs 1 token; AI-personalised sequence emails cost 1 token each.

## Dexisphere sidebar map

Add these groups to the Dexisphere sidebar. Paths are suggested frontend routes; keep them if you have no reason to change them, because notification links point to them.

| Group | Item | Frontend path | Badge |
| --- | --- | --- | --- |
| Autopilot | Automations (with the Suggested strip) | /autopilot/automations | Fixes waiting (`pending` from GET /automation-fixes) |
| Autopilot | Inbox | /autopilot/inbox | `stats.waiting` from GET /inbox/stats |
| Autopilot | Employees | /autopilot/employees | — |
| Autopilot | Connections | /autopilot/connections | — |
| Autopilot | Fixes | /autopilot/fixes | `pending` |
| Autopilot | Value | /autopilot/value | — |
| Customers & campaigns | Forms | /customers/forms | — |
| Customers & campaigns | Replies | /customers/replies | `waiting` from GET /replies |
| Customers & campaigns | Sequences | /customers/sequences | — |
| Customers & campaigns | Newsletters & one-sends | /customers/newsletters | — |
| Top bar | Bell | dropdown + /notifications | `unread` |
| Settings | Notifications | /settings/notifications | — |

**Fixed paths (the backend links to these, so they must exist):**

- `/autopilot/connections?connected=<app>` and `/autopilot/connections?connect_error=<message>&app=<app>`: where users land after one-click connect.
- `/autopilot/fixes`, `/autopilot/automations/{id}`, `/appointments`, `/payments`: used in notification `link` values.
- `/api/unsubscribe/{track_code}?email=<email>` on app.dexisphere.com: the unsubscribe link in every marketing email. If the existing Macrid-era unsubscribe page doesn't already handle this path, add a page there that shows "You're unsubscribed" after calling `POST https://api.dexisphere.com/api/unsubscribe/{track_code}` with `{email}`.

**Remove:** the Social media and Ads tabs, the social and ad-account connect screens (Meta, LinkedIn, X, TikTok, YouTube), and every call to `/social/*` and `/ads/overview`: those routes are gone and return 404. Where the app offered posting, point to Creativeklux instead. Keep "Continue with Google / Facebook" on the login page; that's sign-in and still works.

## Autopilot automations

The user describes a process in plain English, Dexisphere builds it as an automation (a trigger plus steps), shows the plan, and runs it once the user switches it on. It retries, skips, or asks for approval when a step fails, and counts hours saved and money collected.

### Screen: Automations list

`GET /automations?status=`

- Top: a large box "Describe what you want automated" with a mic button and Build. Submitting opens New automation with the text already sent.
- The Suggested for you strip (see Suggestions).
- One card per automation: name, trigger\_label, status pill, runs\_this\_week, failed\_this\_week, last\_result, last\_result\_at.
- Filter pills: All, Active, Draft, Paused, Error.
- Header badge: number of fixes waiting, linking to Fixes.
- Empty state: three clickable example prompts, e.g. "When someone pays, email them the onboarding guide and book a check-in for day 7".

### Screen: New automation

- Left: a chat. The first message calls `POST /automations/draft {prompt}`; every later message calls `POST /automations/{id}/revise {message}` on the same id. Both take 5–20 seconds: show "Building…" with the button disabled.
- Right: the plan in plain words (`summary` lines), the trigger, and the flow chart. Both update after every reply.
- `questions[]` in a reply are shown as the assistant's message in the chat. A 422 with `questions` is shown as questions, not as an error.
- Test: `POST /automations/{id}/test`, then show each step's result inline. Nothing is sent in a test.
- Turn on: `POST /automations/{id}/activate`, then go to the detail page. Never activate as a side effect of draft.
- Webhook trigger: after activate, show `webhook_url` with Copy and "Send a POST with JSON to this URL to start it."

### Screen: Automation detail

`GET /automations/{id}`, `POST /automations/{id}/pause`, `POST /automations/{id}/activate`, `DELETE /automations/{id}`

- Header: name, status pill, trigger, version, Pause or Turn on, Delete (confirm: "Delete this automation? Its run history is kept.").
- The flow chart with `step_stats[key]` on each box: runs, failed (red above 0), skipped; last error on hover.
- A "Change it" box that sends revise and redraws.
- Tabs: Runs (`GET /automations/{id}/runs`), Versions, Plan (summary and source\_prompt).
- Status error: a red banner with `last_error` and "Stopped after 5 failed runs in a row. Change it or turn it back on."

### Screen: Run detail

`GET /automation-runs/{runId}`, `POST /automation-runs/{runId}/replay`

- Summary on top: status, started and finished, minutes\_saved, value\_usd, tokens\_charged.
- Steps in order: title or tool, status pill, ms, attempts. Expanding shows input, output and error as readable key–value rows, not raw JSON.
- Replay when the run is failed, partial, done or waiting\_fix.
- Poll every 3 seconds while queued or running.

### Screen: Fixes

`GET /automation-fixes?status=`, `POST /automation-fixes/{id}/approve`, `POST /automation-fixes/{id}/reject`

- Default tab Needs you (`status=proposed`); second tab All (includes `auto`, fixed on its own).
- Card: automation name, step, diagnosis, the error (collapsed), the proposed change from `proposed_patch.args`.
- Buttons Approve and Keep paused; show the returned message as a toast and refresh.

### Screen: Value

`GET /value?from=&to=`

Five big numbers: hours saved, money collected (US$), customers followed up, runs completed, problems fixed (`fixes_automatic + fixes_approved`), each with the change from `previous`. Period picker: This month (default), Last 7 days, Last 30 days, Custom. Footnote from `method`.

### Drawing the flow chart

Read-only, drawn top to bottom from `automation.steps`.

- First box: the trigger (`trigger_label`).
- Start at `steps[0]`; follow each step's `next` to the step with that key. `null` = end.
- A condition step has two exits, `then` ("Yes") and `else` ("No"), drawn side by side; either can be null.
- Steps never loop back (the backend rejects loops), so it's always a tree.
- Templates like `{{trigger.email}}` in args are shown as small chips ("customer's email"), not raw braces.

| Step type | Label when there's no title | Icon |
| --- | --- | --- |
| tool | The tool in words: send\_email → "Send email" | Depends on tool |
| wait | "Wait" + minutes as minutes, hours or days | Clock |
| condition | "If" + if.left if.op if.right in words | Branch |
| notify | "Tell me" + first line of message | Bell |
| ask\_agent | "Ask the agent" + first line of prompt (with employee\_id: the employee's name) | Sparkle |
| http | METHOD path + connection name (look it up by connection\_id) | Plug |
| stop | "Stop" | Stop |

An http step has `connection_id, method, path, query, body`; its run output is `{status, body}`. A 401/403 from the API pauses the run as waiting\_fix ("the API key was refused"); 429 and 5xx are retried automatically.

### Triggers

| Type | Label | Config |
| --- | --- | --- |
| schedule | On a schedule | from the AI; `next_run_at` shows when |
| payment | A payment event comes in | `{events:["payment.success"]}` |
| webhook | Another app calls a webhook URL | public `webhook_url` |
| email.received | An email arrives in a connected mailbox | `mailbox_id` (empty = all), `from_contains`, `subject_contains`. Show "Checks every 5 minutes". No mailbox → a "Connect a mailbox" link. Data: trigger.from, from\_email, subject, preview, mailbox, date |
| email.sorted | The inbox assistant sorts an email | optional `categories[]`, `priorities[]`, `mailbox_id`, `needs_review` |

The full list with each trigger's config and data, plus every tool and its parameters, comes from `GET /automations/catalog`. New tool: `enroll_in_sequence`.

### Data shapes

**Automation:** id, agent\_id, name, description, status (draft, active, paused, error), trigger\_type, trigger\_label, trigger\_config, summary\[\], version, run\_count, failures\_count, last\_error, last\_run\_at, last\_success\_at, next\_run\_at. Full adds steps, source\_prompt, webhook\_url. List rows add runs\_this\_week, failed\_this\_week, last\_result, last\_result\_at.

**Step:** key, type, title, plus by type: tool + args; minutes; if {left, op, right} + then + else; message; prompt (+ employee\_id); connection\_id/method/path/query/body; plus next.

**Run:** id, automation\_id, automation\_version, status (queued, running, waiting, waiting\_fix, done, partial, failed), is\_test, trigger\_type, trigger\_payload, steps\_done, tokens\_charged, minutes\_saved, value\_usd, resume\_at, error, started\_at, finished\_at, created\_at.

**Run step:** id, step\_key, type, tool, status (done, failed, skipped, simulated), input, output, error, error\_class (temporary, auth, data, tokens, unknown), attempts, ms, created\_at. A retried step appears twice: failed, then done.

**Fix:** id, automation\_id, automation\_name, run\_id, step\_key, error\_class, error, diagnosis, proposed\_patch ({args} or null), status (proposed, auto, approved, applied, rejected), approved\_via (app, chat), resolved\_at, created\_at.

**Value current/previous:** hours\_saved, money\_collected\_usd, customers\_followed\_up, runs\_completed, runs\_failed, fixes\_automatic, fixes\_approved.

### Status labels and colours (use everywhere)

| Applies to | Value | Label | Colour |
| --- | --- | --- | --- |
| Automation | draft / active / paused / error | Draft / On / Paused / Stopped | Grey / Green / Amber / Red |
| Run | queued, running | Running | Blue + spinner |
| Run | waiting | Waiting until resume\_at | Blue |
| Run | waiting\_fix | Needs you (links to Fixes) | Amber |
| Run | done / partial / failed | Done / Done, some skipped / Failed | Green / Amber / Red |
| Run step | done / failed / skipped / simulated | Done / Failed / Skipped / Test only | Green / Red / Amber / Grey |
| Fix | proposed / auto / approved, applied / rejected | Needs you / Fixed automatically / Fix applied / Kept paused | Amber / Green / Green / Grey |

**Polling:** list and detail every 30 seconds while the tab is visible; run detail every 3 seconds while running. Nothing else polls.

**Old agent automations:** `/agents/{agentId}/automations` still work for an agent's own scheduled jobs; they are not part of these screens. Employee agents are hidden from the normal Agents list (their agent\_ids come from GET /employees).

## AI employees

An employee is its own agent with a role playbook. It works shifts on a schedule (in the owner's timezone) and sends the owner a report on WhatsApp, Telegram or Slack after each shift. Automations can hand work to an employee (an ask\_agent step with employee\_id). The owner can also hire by chat ("hire a bookkeeper").

### Screen: Hire (Lindy-style grid)

`GET /employees/roles` returns 15 roles: `{role, label, default_name, group, about, outcomes[3], needs[], missing[], default_schedule:{days,hour,minute}, needs_duties}`.

- Cards grouped by `group`: Run the business, Grow revenue, Keep customers, Custom.
- Each card: label, about, three ✓ outcomes, and icons for what it works in (`needs`: creativeklux, woxelo, mailbox, payments).
- The last card, Anything else (`custom`), has a dashed border and asks for duties (`needs_duties: true`).
- When `missing` isn't empty, show it in amber with a button to the right page: Connect Creativeklux / Connect Woxelo (Connections), Connect a mailbox (Mailboxes), Connect a payment account (Payments). Hiring then returns 422 with `message` and `missing[]`.
- Hire form: name (prefilled with default\_name), duties, schedule as day chips Mon–Sun (1–7) and a time picker, prefilled with default\_schedule.

| Role key | Label | Default name | Group | Needs | Default shift |
| --- | --- | --- | --- | --- | --- |
| executive\_assistant | Executive Assistant | Avery | Run the business | mailbox | Mon–Fri 8:00 |
| finance\_clerk | Bookkeeper | Riley | Run the business | payments | Mon–Fri 8:00 |
| data\_analyst | Data Analyst | Reese | Run the business | — | Mon 9:00 |
| project\_manager | Project Manager | Jamie | Run the business | — | Mon–Fri 8:45 |
| recruiter | Recruiter | Drew | Run the business | mailbox | Mon–Fri 10:00 |
| operations\_manager | Operations Manager | Quinn | Run the business | — | Mon, Wed, Fri 9:30 |
| sales\_rep | Sales Development Rep | Maya | Grow revenue | — | Mon–Fri 9:00 |
| marketing\_strategist | Marketing Strategist | Morgan | Grow revenue | — | Mon 8:30 |
| social\_media\_manager | Social Media Manager | Skyler | Grow revenue | creativeklux | Mon, Wed, Fri 9:00 |
| media\_buyer | Media Buyer | Parker | Grow revenue | creativeklux | Daily 8:00 |
| web\_builder | Website & App Builder | Rowan | Grow revenue | woxelo | Mon, Thu 10:00 |
| account\_manager | Account Manager | Jordan | Keep customers | — | Mon–Fri 9:00 |
| customer\_service | Customer Service Rep | Casey | Keep customers | mailbox | Mon–Sat 8:30 |
| receptionist | Receptionist | Taylor | Keep customers | — | Mon–Sat 8:00 |
| custom | Anything else | Sam | Custom | — | Mon–Fri 9:00 |

Render the grid from the API, not from this table: labels, needs and schedules may change without a frontend release.

### Screen: Employees list and detail

- List: a card per employee with display\_name, role\_label, an On/Off switch (`PUT /employees/{id} {is_active}`), next\_shift\_at, shift\_count, and last\_error in red when set. A Hire button opens the grid.
- Detail: edit name, duties and schedule; Run shift now (`POST /employees/{id}/shift`, 20–60 seconds, then show the report); shift history from `GET /employees/{id}/shifts` (status, report, delivered, how long it took, date).
- Let go: confirm, then `DELETE /employees/{id}`. It switches the employee off; past reports are kept.

| Method | Path | Body / returns |
| --- | --- | --- |
| GET | /employees/roles | roles\[\] as above |
| GET | /employees | employees: \[Employee\] |
| POST | /employees | {role, display\_name?, duties?, schedule?:{days:\[1..7\], hour, minute}} → 201 {message, employee}; 422 {message, missing\[\]} |
| PUT | /employees/{id} | any of display\_name, duties, is\_active, schedule → {employee} |
| POST | /employees/{id}/shift | slow → {report, delivered, message} |
| GET | /employees/{id}/shifts | paginator shifts.data: \[{id, status, report, error, delivered, ms, created\_at}\] |
| DELETE | /employees/{id} | switches it off |

**Employee:** id, agent\_id, role, role\_label, display\_name, duties, schedule {days, hour, minute}, is\_active, next\_shift\_at, last\_shift\_at, shift\_count, last\_error, created\_at.

Role keys sales\_rep and finance\_clerk are unchanged from earlier, so employees already hired keep working; only their labels changed.

## Connections and one-click connect

One Connections page (/autopilot/connections) holds two things: the three Netsprin app cards at the top, and "Connect any API" below.

### Netsprin app cards (Creativeklux, Woxelo, Ebunode)

It works like Google connectors: the user clicks Connect, signs in to the app (a free account is enough, and they can sign up there), approves, and lands back in Dexisphere connected. No key to copy.

- Whatever Dexisphere asks that app to do is paid with the user's Dexisphere tokens at what it really cost (4,000 tokens = US$1).
- The app's own plan limits (number of sites, brands, apps and so on) still apply.

| Card | Text on the card |
| --- | --- |
| Creativeklux | Design ad and social creatives, schedule and publish posts, run ads |
| Woxelo | Build and change websites, mobile apps and sales funnels |
| Ebunode | Build, change and publish apps, software and games |

Flow:

1. Load cards from `GET /automation-connections/presets` → `presets: [{preset, name, about, key_hint, one_click, connection_id}]`. `connection_id` set = already connected.
2. Connect → `POST /apps/{preset}/connect` (preset = creativeklux, woxelo or ebunode) → `{url}`. Send the browser to `url` in the same tab.
3. The user comes back to `/autopilot/connections?connected=woxelo`, or `?connect_error=<message>&app=woxelo`. Show a success toast or the error, remove the query string, and reload the presets.
4. A connected card shows Connected, usage, Test (`POST /automation-connections/{id}/test`) and Disconnect (`DELETE /automation-connections/{id}`, which also revokes the key on the app's side).
5. Usage: `GET /apps/usage?days=30` → `{days, tokens_per_dollar, apps:[{connection_id, name, preset, charges, usd, tokens, last_at}]}`. Show e.g. "412 tokens this month" on the card.
6. A small "Use an API key instead" link opens a field for the key (hint from `key_hint`) and calls `POST /automation-connections {preset, secret}`.

The connect link lasts 20 minutes. If the user takes longer, they come back with a connect\_error; Connect again starts over.

### Connect any API

The user adds any HTTPS API once; after that, "create the order in my shop API" builds an http step against it. With a docs URL, the AI reads the docs and keeps a short summary in `notes`.

- List: name, base\_url, auth\_type, a green or red dot (last\_error), last\_used\_at, On/Off switch.
- Add/edit form: Name, Base URL (https only), Docs URL (optional, recommended), Auth type (None, Bearer token, Header, Query parameter, Basic; for Header or Query also auth\_name, e.g. X-API-Key), Secret as a password field. The secret is never returned: show "•••• saved" when `has_secret` is true and send `secret` only when the user types a new one.
- Test: optional method and path (e.g. GET /v1/me); show the status code and body.
- Show `notes` read-only under "What Dexisphere learned from the docs".

| Method | Path | Body / returns |
| --- | --- | --- |
| GET | /automation-connections/presets | presets\[\] |
| POST | /apps/{preset}/connect | → {url} |
| GET | /apps/usage | ?days= (1–90, default 30) |
| GET | /automation-connections | connections: \[Connection\] |
| POST | /automation-connections | {name, base\_url, auth\_type: none\|bearer\|header\|query\|basic, auth\_name?, secret?, docs\_url?} or {preset, secret} → 201 {connection}; 422 for private or unreachable addresses |
| PUT | /automation-connections/{id} | any of the above plus is\_active |
| POST | /automation-connections/{id}/test | {method?: GET\|POST, path?} → {message, response:{status, body}} |
| DELETE | /automation-connections/{id} | automations using it pause and ask the owner |
| GET (public) | /apps/callback | backend only: the app sends the browser here; it redirects to the Connections page. Never call it from the frontend |

**Connection:** id, name, base\_url, auth\_type, auth\_name, has\_secret, docs\_url, notes, is\_active, last\_error, last\_used\_at, created\_at, preset.

## Suggestions ("I noticed you do this")

Every Monday at 10:00 in the owner's timezone, Dexisphere reads the last 30 days of what the owner asked their agents to do by hand, and suggests up to 3 automations for things that happened at least 3 times. The owner also gets a WhatsApp message ("reply automate suggestion 4").

- Where: a "Suggested for you" strip at the top of the Automations list (status new), plus a full list with tabs New, Accepted, Dismissed.
- Card: title, description, "Seen N times" (evidence\_count), up to 3 example requests.
- Build it → accept. It returns a draft automation; open it in New automation, where the user tests it and switches it on.
- Not useful → dismiss.
- Look now button: runs the scan immediately (10–30 seconds).

| Method | Path | Body / returns |
| --- | --- | --- |
| GET | /automation-suggestions | ?status=new\|accepted\|dismissed → paginator suggestions.data: \[{id, title, description, evidence\_count, examples\[\], status, automation\_id, created\_at}\] |
| POST | /automation-suggestions/scan | → {new:\[Suggestion\], message} |
| POST | /automation-suggestions/{id}/accept | → 201 {automation, questions} (same as /automations/draft) |
| POST | /automation-suggestions/{id}/dismiss | → {status:true} |

## Notifications (bell, email, chat)

Everything important on the account is saved for the bell and can also go out by email and to the owner's chat (their briefing channel on WhatsApp, Telegram or Slack, otherwise their agent's WhatsApp or Telegram). Each user picks which events notify and where. A burst of the same event (a customer import, a sales rush) becomes one bell entry with a `count`.

### Bell (top bar)

- Badge from `GET /notifications/unread-count`. Poll every 60 seconds and when the tab regains focus.
- Dropdown: latest 10 (`GET /notifications?per_page=10`): level icon (info, success, warning, error), title, time ago, a bold unread dot, and "×N" when count > 1.
- Clicking an entry: `POST /notifications/{id}/read`, then open its `link` inside the app.
- Mark all read: `POST /notifications/read-all`.

### Notifications page

Filter chips All, Unread, Payments, Customers, Inbox, Campaigns, Autopilot, Agent (`?group=` or `?unread=1`), a paged list, and × on each row (`DELETE /notifications/{id}`).

### Settings › Notifications

- Three master switches: In app, Email, Chat; and a "Send emails to" field (empty = the account email).
- A table of events grouped by group, each row with In app / Email / Chat checkboxes.
- Save sends only what changed, e.g. `{events:{refund:{email:false}}}`.

| Method | Path | Body / returns |
| --- | --- | --- |
| GET | /notifications | ?unread=1, ?group=, ?event=, ?per\_page= (max 100, default 20) → {notifications:\[Notification\], unread, page, last\_page, total} |
| GET | /notifications/unread-count | {unread} |
| POST | /notifications/{id}/read | {unread} |
| POST | /notifications/read-all | {marked, unread:0} |
| DELETE | /notifications/{id} | {unread} |
| GET | /notifications/settings | {settings:{channels:{in\_app,email,chat}, email\_to, events:{\<event>:{group,label,in\_app,email,chat}}}, groups} |
| PUT | /notifications/settings | any of {channels, email\_to, events} → {settings} |

**Notification:** id, event, level, title, body, link, data, channels (where it actually went), count, read, read\_at, created\_at, updated\_at. `link` is a path inside app.dexisphere.com.

| Group | Events |
| --- | --- |
| payments | payment\_received, payment\_failed, refund, dispute, subscription (chat off by default: each payment connection already sends its own WhatsApp alert) |
| customers | customer\_added, form\_submitted, reply\_waiting, capture\_failed, appointment\_booked, meeting\_notes |
| inbox | inbox\_urgent, inbox\_needs\_review (bell + chat by default), inbox\_auto\_sent (bell only) |
| campaigns | sequence\_replied, mailing\_sent, send\_failed |
| autopilot | automation\_needs\_you, automation\_stopped, weekly\_value, employee\_report, suggestion |
| agent | agent\_sent (5 or more people), agent\_send\_failed |

Labels for each event come from the settings endpoint; don't hard-code them.

## Inbox assistant

It works on the mailboxes users already connect on the Mailboxes page (Gmail, Outlook, Yahoo, Zoho or any IMAP server, with an app password). Once switched on for a mailbox, every new email is:

- **Sorted** into Sales, Support, Billing, Partnerships, Jobs or Others (or the user's own categories, up to 12), with a priority (High, Medium, Low) and a one-line summary.
- **Labeled** in Gmail with its category, "High Priority" and "Needs Review" where they apply. Gmail only; other providers have no labels.
- **Given a reply.** By default the draft waits in the mailbox's Drafts folder (Gmail Drafts for Gmail). For the categories the user picks, it's sent straight away. A draft flagged Needs Review, or one with a \[placeholder\] left in it, is never sent on its own.

First switch-on: it looks at the last 24 hours (at most 10 emails), then checks new mail every 2 minutes. It never marks mail as read. Each email costs 1 token.

### Screen: Inbox assistant setup (per mailbox)

`GET /inbox-assistant` lists every mailbox with its settings; `PUT /inbox-assistant/{mailboxId}` saves.

- On/off switch (`enabled`).
- "About your business" (`about`): facts replies may use, such as prices, hours, policies.
- Tone: friendly, professional or short (`tones` from the GET).
- Sender name and signature.
- Categories table: label, what belongs in it (about), enabled, Draft replies (draft), Send on its own (auto\_send), plus Add category and a remove action.
- Switches: Gmail labels (`apply_labels`, hidden when `can_label` is false), Save drafts (`save_drafts`), High Priority label (`priority_label`), Needs Review label (`review_label`).
- Senders to ignore (`skip_senders[]`).
- Custom IMAP only: SMTP host, port and encryption. Without them it can only save drafts (`can_send: false`): disable Send on its own and say why.
- Check now: `POST /inbox-assistant/{mailboxId}/run`.
- Show last\_run\_at, and last\_error in red.

### Screen: Inbox

- Tabs: Waiting (`waiting=1`), All, Needs review (`status=needs_review`), Sent (`status=sent`).
- Filter chips for category and priority, a mailbox picker, a search box.
- Row: sender, subject, category pill, priority pill (High in red), summary, status.
- Stats card from `GET /inbox/stats?days=7`: sorted, drafted, sent, waiting, minutes saved.

### Screen: Email detail

- The original email (`body`).
- Summary and, when flagged, why it needs review (`review_reason`).
- The draft in editable fields (draft\_subject, draft\_body) with:
  - Send (`POST /inbox/{id}/send {subject?, body?}`). A 422 for a \[placeholder\] left: highlight the placeholders.
  - Rewrite: asks for an instruction ("shorter", "offer a call Tuesday") → `POST /inbox/{id}/redraft {instruction}` (slow).
  - Category and Priority pickers (`PUT /inbox/{id}`). A new category adds that Gmail label.
  - No reply needed (`POST /inbox/{id}/dismiss`).

| Method | Path | Body / returns |
| --- | --- | --- |
| GET | /inbox-assistant | {mailboxes:\[{mailbox\_id, email, provider, is\_gmail, can\_label, can\_send, smtp, is\_active, last\_error, last\_run\_at, waiting, settings}\], categories, tones} |
| PUT | /inbox-assistant/{mailboxId} | any of enabled, about, tone, signature, sender\_name, apply\_labels, save\_drafts, priority\_label, review\_label, skip\_senders\[\], categories:{key:{label, about, enabled, draft, auto\_send, remove}}, smtp\_host, smtp\_port, smtp\_encryption → {mailbox} |
| POST | /inbox-assistant/{mailboxId}/run | checks now, in the background |
| GET | /inbox | ?mailbox\_id, category, priority, status, waiting=1, search, per\_page → {items, page, last\_page, total} |
| GET | /inbox/stats | ?days=7 → {stats:{sorted, drafted, sent, auto\_sent, needs\_review, waiting, high\_priority, by\_category, by\_status, minutes\_saved}} |
| GET | /inbox/{id} | the item plus body, draft\_subject, draft\_body, reply\_to |
| PUT | /inbox/{id} | {category?, priority?} |
| POST | /inbox/{id}/send | {subject?, body?} → sends and deletes the draft from Drafts; 422 on placeholder or SMTP failure |
| POST | /inbox/{id}/redraft | {instruction} |
| POST | /inbox/{id}/dismiss | no reply needed |

**Item:** id, mailbox\_id, from\_name, from\_email, subject, preview, received\_at, category, priority, summary, needs\_review, review\_reason, reply\_needed, has\_draft, draft\_saved, labels, status, sent\_by, sent\_at, error, automated, created\_at.

| status | Label | Colour |
| --- | --- | --- |
| new, sorted | Sorted | Grey |
| drafted | Draft ready | Blue |
| needs\_review | Needs you | Amber |
| sent | Sent | Green |
| auto\_sent | Sent on its own | Green |
| dismissed | No reply needed | Grey |
| failed | Failed | Red |

Default categories (keys): sales, support, billing, partnerships, jobs, others.

### Mailboxes page changes

- `GET /mailboxes` now returns `can_send`, `can_label` and `assistant_on` per mailbox; show an "Assistant on" pill and a link to setup.
- The providers list includes each provider's SMTP defaults. For Other (IMAP), add SMTP host, port and encryption fields to the connect form.

### Chat

The agent understands "what needs me in my inbox", "send reply 12", "make reply 12 shorter" and "that one is billing". The screens don't need to explain chat.

## Customers & campaigns

A new sidebar group with four pages: Forms, Replies, Sequences, and Newsletters & one-sends. Every list comes back newest first.

**Senders.** Everything is sent through the user's connected mailbox (preferred, because it can also notice replies) or an SMTP sending account. Every create/edit form that sends has a Sender picker filled from `GET /senders` → `{mailboxes:[{type, id, email, detects_replies}], mail_accounts:[{type, id, email, name, detects_replies}]}`. Send the choice as `sender_mailbox_id` or `sender_mail_account_id` (one of them). With an SMTP account, show "Replies can't be detected with this sender".

**Sending pace** (show as help text): about 20 emails per minute per sender, at most 400 per day per sender, and within the plan's email allowance. When the allowance runs out, emails wait and the owner is told. Unsubscribed people are always left out.

### Forms (capture sources)

What happens to each submission:

1. A form posts to the source's secret `capture_url`.
2. Dexisphere cleans the answers (name casing, email, phone, website), rejects throwaway or dead email domains, and saves the person as a customer on the source's list.
3. Within a minute the AI scores them High / Medium / Low with a one-line reason and drafts a personal first reply.
4. The reply waits on Replies (unless approval is off), and the owner gets a WhatsApp message: "approve reply 12".
5. The submission is logged to a Google Sheet when Sheets is connected and logging is on.
6. Warm customers (default: High and Medium) go onto the chosen follow-up sequence, starting no sooner than 2 days after the first reply.
7. If anything fails, the owner is told.

**List page:** a card per source: name, kind icon, captured\_count, last\_captured\_at, a Sheet link (`sheet_url`), is\_active switch, last\_error in red.

**Create / edit form:**

- Name; Kind: google\_form, typeform, tally, jotform, website, webhook (`kinds` from GET /capture-sources).
- List (optional; empty creates a new list).
- "Who is a good customer" (`about`), used for scoring.
- Reply on/off (`reply_enabled`), reply instructions, Approve each reply first (`approval_required`, on by default).
- Sender.
- Follow-up sequence (`follow_up_sequence_id`) and the scores it applies to (`follow_up_scores`, checkboxes High/Medium/Low sent as "high,medium").
- Log to Google Sheets (`sheet_enabled`). If Google Sheets isn't connected, show a Connect link.

**Connect screen:** `GET /capture-sources/{id}/setup` → `{capture_url, steps[], script}`. Show the URL with Copy and the numbered steps. For Google Forms, show `script` in a code box with Copy (the user pastes it into the form's Apps Script editor). A Send a test button calls `POST /capture-sources/{id}/test`.

**Captured list:** `GET /captures?source_id&score&status&search&per_page`. Row: name, email, company, score pill (High green, Medium amber, Low gray) with `score_reason`, status, problems; expands to show every form answer (`fields`). Capture statuses: new, scored, awaiting\_approval, replied, no\_reply, duplicate, invalid, failed.

**Capture:** id, source\_id, lead\_id, name, email, phone, company, message, fields, valid, problems\[\], score, score\_reason, status, reply\_id, logged\_to\_sheet, created\_at.

**Source:** id, name, kind, capture\_url, list\_id, about, reply\_enabled, reply\_instructions, approval\_required, sender\_mailbox\_id, sender\_mail\_account\_id, follow\_up\_sequence\_id, follow\_up\_scores, sheet\_enabled, sheet\_url, is\_active, captured\_count, last\_captured\_at, last\_error, created\_at.

### Replies (approval queue)

- Default: `GET /replies?status=pending`. Card: To (name, email), subject and body editable, Approve & send, Reject; checkboxes with Approve selected (`POST /replies/approve-many {ids}` → `{approved, skipped:[{id, reason}]}`).
- Editing without sending: `PUT /replies/{id} {subject?, body?}` (pending only).
- `has_placeholder: true` = the text has a \[placeholder\]: highlight it; approving is refused until it's filled.
- Tabs: Waiting (pending), Sent, Failed. Sidebar badge: `waiting`.
- `kind` filter: first\_reply, sequence (sequence steps that need approval).

**Reply:** id, kind, email, name, subject, body, status (pending, approved, sending, sent, rejected, failed, skipped), ref\_type, ref\_id, lead\_id, has\_placeholder, scheduled\_at, sent\_at, error, created\_at.

### Sequences

- **List:** card per sequence with name, status (draft, active, paused), sender, and stats: enrolled\_count, active\_count (on it now), replied\_count, sent\_count.
- **Builder:** a vertical list of steps (up to the max the API allows). Each step: delay (`delay_days` 0–90, `delay_hours` 0–23, shown as "Wait N days, M hours"), Send to (`send_if`: no\_reply = people who haven't replied (default), replied, always), subject, body, Personalise with AI (`ai_personalize`, 1 token per email).
- Merge tags, offered as insert chips: `{{first_name}}`, `{{name}}`, `{{company}}`, `{{email}}`.
- **Write it for me:** `POST /sequences/draft {goal, steps?}` (slow) returns a saved draft sequence; open it in the builder.
- **Header:** name, sender, Approve each email (`require_approval`), Switch on (`POST /sequences/{id}/activate`) / Pause (`POST /sequences/{id}/pause`). Switching on is refused while a step has a \[placeholder\], unless approval is on: show the message.
- **People tab:** `GET /sequences/{id}/enrollments?status=` → rows {id, email, name, lead\_id, step, replied, replied\_at, status, next\_at, last\_sent\_at, source, created\_at}, with Stop (`POST /enrollments/{id}/stop`).
- **Add people:** `POST /sequences/{id}/enroll` with `{list_id}`, `{lead_ids:[]}` or `{people:[{email, name}]}` → `{added, skipped}`. Offer a list picker, a customer picker and a paste box.
- **Reply detection:** with a mailbox sender (`detects_replies: true`) each person is checked for a reply before every step, and the inbox assistant also flags replies as they arrive. Replying moves them to the replied steps and notifies the owner.

**Sequence:** id, name, description, status, steps\[{delay\_days, delay\_hours, send\_if, subject, body, ai\_personalize}\], require\_approval, sender\_mailbox\_id, sender\_mail\_account\_id, detects\_replies, enrolled\_count, replied\_count, sent\_count, active\_count, created\_at, updated\_at.

### Newsletters & one-sends

- **Newsletter:** name, "What it's about and its voice" (`about`, used for AI drafts), sender, its subscriber list (created automatically, or pick `list_id`), is\_active. Show `subscribers` and `issues`.
- **Signup:** the public `subscribe_url` takes `POST {email, name?}` → `{ok, message}` or `{ok:false, error}`. Give it Copy and a small embeddable HTML form snippet, e.g.:

```html
<form method="post" action="SUBSCRIBE_URL">
  <input name="name" placeholder="Your name">
  <input name="email" type="email" required placeholder="you@example.com">
  <button>Subscribe</button>
</form>
```

- **Issue / one-send editor:** subject and body (merge tags work), Write it with AI (`POST /mailings/draft {newsletter_id?, topic}` → `{subject, body}`, slow), Send test (`POST /mailings/{id}/test {email?}`, default the account email), Send now or Schedule (`POST /mailings/{id}/send {at?}`).
- An issue is `POST /mailings` with `newsletter_id`. A one-send is `POST /mailings` with `list_id` and no newsletter\_id.
- **History:** `GET /mailings?kind=newsletter|one_send&newsletter_id&status` → subject, status (draft, scheduled, sending, sent, cancelled, failed), recipients, sent\_count, failed\_count, suppressed\_count (unsubscribed, left out), scheduled\_at, sent\_at. Cancel (`POST /mailings/{id}/cancel`) while scheduled or sending. Edit and delete only while draft.
- Every marketing email carries an unsubscribe link and a List-Unsubscribe header.

**Newsletter:** id, name, about, list\_id, subscribers, sender\_mailbox\_id, sender\_mail\_account\_id, subscribe\_url, is\_active, issues, created\_at.

**Mailing:** id, kind, newsletter\_id, list\_id, subject, status, scheduled\_at, sent\_at, recipients, sent\_count, failed\_count, suppressed\_count, sender\_mailbox\_id, sender\_mail\_account\_id, error, created\_at (GET /mailings/{id} adds body).

### Chat and automations

The agent understands "what's waiting for approval", "approve reply 12" and "put my Austin dentists list on the quote follow-up". Automations can use `enroll_in_sequence` as a step. Notifications: reply\_waiting, capture\_failed, sequence\_replied, mailing\_sent, send\_failed.

## Creativeklux

Two things to build: the consent page Dexisphere sends users to, and an API keys screen. Base: `https://api.creativeklux.com/api/creativeklux-userend`, normal user token, and the brand as usual (`brand_id` or `X-Brand-Id`).

### Page: /connect/dexisphere (app.creativeklux.com)

Dexisphere opens `https://app.creativeklux.com/connect/dexisphere?client=dexisphere&state=…&code_challenge=…&code_challenge_method=S256&redirect_uri=…`.

1. **Not signed in:** show the normal sign-in / sign-up (Google included). After sign-in or sign-up, come back to this same URL with the same query string. Store the full URL before sending them to sign in.
2. **Signed in:** a centred consent card:
   - Dexisphere logo → Creativeklux logo.
   - "Dexisphere wants to work in your Creativeklux account".
   - What it may do: "Design ad and social creatives, schedule and publish posts, run ads".
   - "Paid with your Dexisphere tokens. Your plan limits still apply."
   - Brand picker (required when the user has more than one brand; preselect the current brand).
   - Copilot picker (optional, "Any copilot"): limits Dexisphere to that copilot's tools.
   - Allow and Cancel.
3. **Allow:** `POST /connect/approve` with `{client, state, code_challenge, redirect_uri, brand_id, copilot_id?}`, every value passed straight from the query string. Response `{redirect}` → `window.location = redirect`.
4. **Cancel:** `window.location = redirect_uri + '?error=cancelled&state=' + state`.
5. **422:** show `message` ("That return address is not allowed." or "That copilot is not on this brand.").

Connecting again replaces the earlier Dexisphere key for that brand.

### Screen: Settings › API keys (per brand)

- List `GET /api-keys` → `{keys:[Key]}`: name, key\_prefix…, copilot, last\_used\_at, use\_count, and a "Dexisphere" badge when `paid_by` is dexisphere ("Paid with Dexisphere tokens").
- Create `POST /api-keys {name, copilot_id?}` → `{key, api_key, message}`. Show `api_key` once in a modal with Copy and "You won't see this again". Max 20 keys per brand (422 message).
- Revoke `DELETE /api-keys/{id}` with a confirm. Revoking the Dexisphere key disconnects Dexisphere.
- Empty state: "Connect this brand to Dexisphere: open Dexisphere → Autopilot → Connections and click Connect on Creativeklux."

**Key:** id, name, key\_prefix, copilot\_id, last\_used\_at, use\_count, revoked, paid\_by (null or dexisphere), created\_at.

Note: Creativeklux's userend responses here don't carry `status`; a non-2xx status code with `message` is the error.

### Not for the frontend

`/api/creativeklux-external/v1/*` (me, tools, tools/{name}, ask, usage, revoke, token) is server-to-server, used by Dexisphere with the key. Don't call it from the browser. Credits are converted at 12,000 Creativeklux credits = US$1 when Dexisphere pays.

## Woxelo

Same two things as Creativeklux, with autopilots in place of brands. Base: `https://api.woxelo.com/api/woxelo-userend`, normal user token. Responses carry `status`.

### Page: /connect/dexisphere (app.woxelo.com)

Same query string and sign-in handling as Creativeklux.

- Consent card: "Dexisphere wants to work in your Woxelo account". What it may do: "Build and change websites, mobile apps and sales funnels". "Paid with your Dexisphere tokens. Your plan limits still apply."
- Autopilot picker (optional): list the user's autopilots; default "Use my newest autopilot". Without `autopilot_id` the backend uses the newest autopilot, or creates one called "Dexisphere".
- Allow: `POST /connect/approve {client, state, code_challenge, redirect_uri, autopilot_id?}` → `{redirect}` → `window.location = redirect`.
- Cancel: `redirect_uri?error=cancelled&state=<state>`.
- 422: show `message`: return address not allowed, or "Your plan has no room for another autopilot…" (show an Upgrade button next to it). 404: "Active workspace not found."

### Screen: Autopilot › API keys tab

- List `GET /autopilots/{autopilotId}/api-keys` → `{keys}`; create `POST /autopilots/{autopilotId}/api-keys {name}` → `{key, api_key, message}` (show once); revoke `DELETE /api-keys/{id}`.
- Same columns, Dexisphere badge, 20-key limit and empty state as Creativeklux ("…click Connect on Woxelo").

**What Dexisphere can do there** (for the consent text, no UI needed): list\_my\_projects, build\_project, edit\_project, resume\_build, build\_status, publish\_project. Deleting stays inside Woxelo. Credits: 4,000 Woxelo credits = US$1.

`/api/woxelo-external/v1/*` (me, tools, tools/{name}, usage, revoke, token) is server-to-server only.

## Ebunode

Same as Woxelo, with Ultragents in place of autopilots, scoped to the current workspace. Base: `https://api.ebunode.com/api/ebunode-userend`, normal user token. Responses carry `status`.

### Page: /connect/dexisphere (app.ebunode.com)

Dexisphere links to exactly `https://app.ebunode.com/connect/dexisphere`. If the Ebunode frontend lives on another domain, tell the backend so the link can be changed.

- Consent card: "Dexisphere wants to work in your Ebunode account". What it may do: "Build, change and publish apps, software and games". "Paid with your Dexisphere tokens. Your plan limits still apply."
- Ultragent picker (optional), default "Use my newest Ultragent". Without `ultragent_id` the backend uses the newest Ultragent in the current workspace, or creates one called "Dexisphere".
- Allow: `POST /connect/approve {client, state, code_challenge, redirect_uri, ultragent_id?}` → `{redirect}`.
- Cancel and errors: as Woxelo (no room for an Ultragent → Upgrade button; 404 "Active workspace not found.").

### Screen: Ultragent › API keys tab

- List `GET /ultragents/{ultragentId}/api-keys`; create `POST /ultragents/{ultragentId}/api-keys {name}` (show `api_key` once); revoke `DELETE /api-keys/{id}`.
- Same columns, Dexisphere badge, 20-key limit and empty state ("…click Connect on Ebunode").

**What Dexisphere can do there:** list\_my\_projects, build\_project, change\_project, build\_status, publish\_project. Deleting stays inside Ebunode. Credits: 4,000 Ebunode credits = US$1.

`/api/ebunode-external/v1/*` (me, tools, tools/{name}, usage, revoke, token) is server-to-server only.

## Complete route reference

Every route added Dec 6–7, taken from the routes files on the servers. **Token** = the signed-in user's Bearer token. **Public** = no token (called by forms, other apps or a browser redirect). **Server only** = called by Dexisphere's backend with an API key; never from a browser.

One existing route changed: `GET /api/dexisphere-userend/mailboxes` now also returns can\_send, can\_label, assistant\_on and per-provider SMTP defaults.

### Dexisphere (https://api.dexisphere.com)

| Method | Path | Auth | Section |
| --- | --- | --- | --- |
| GET | /api/dexisphere-userend/automations/catalog | Token | Automations |
| GET | /api/dexisphere-userend/automations | Token | Automations |
| POST | /api/dexisphere-userend/automations/draft | Token | Automations |
| GET | /api/dexisphere-userend/automations/{id} | Token | Automations |
| DELETE | /api/dexisphere-userend/automations/{id} | Token | Automations |
| POST | /api/dexisphere-userend/automations/{id}/revise | Token | Automations |
| POST | /api/dexisphere-userend/automations/{id}/activate | Token | Automations |
| POST | /api/dexisphere-userend/automations/{id}/pause | Token | Automations |
| POST | /api/dexisphere-userend/automations/{id}/test | Token | Automations |
| GET | /api/dexisphere-userend/automations/{id}/runs | Token | Automations |
| GET | /api/dexisphere-userend/automation-runs/{runId} | Token | Automations |
| POST | /api/dexisphere-userend/automation-runs/{runId}/replay | Token | Automations |
| GET | /api/dexisphere-userend/automation-fixes | Token | Automations |
| POST | /api/dexisphere-userend/automation-fixes/{id}/approve | Token | Automations |
| POST | /api/dexisphere-userend/automation-fixes/{id}/reject | Token | Automations |
| GET | /api/dexisphere-userend/value | Token | Automations |
| GET | /api/dexisphere-userend/automation-connections/presets | Token | Connections |
| POST | /api/dexisphere-userend/apps/{preset}/connect | Token | Connections |
| GET | /api/dexisphere-userend/apps/usage | Token | Connections |
| GET | /api/dexisphere-userend/automation-connections | Token | Connections |
| POST | /api/dexisphere-userend/automation-connections | Token | Connections |
| PUT | /api/dexisphere-userend/automation-connections/{id} | Token | Connections |
| POST | /api/dexisphere-userend/automation-connections/{id}/test | Token | Connections |
| DELETE | /api/dexisphere-userend/automation-connections/{id} | Token | Connections |
| GET | /api/dexisphere-userend/employees/roles | Token | Employees |
| GET | /api/dexisphere-userend/employees | Token | Employees |
| POST | /api/dexisphere-userend/employees | Token | Employees |
| PUT | /api/dexisphere-userend/employees/{id} | Token | Employees |
| POST | /api/dexisphere-userend/employees/{id}/shift | Token | Employees |
| GET | /api/dexisphere-userend/employees/{id}/shifts | Token | Employees |
| DELETE | /api/dexisphere-userend/employees/{id} | Token | Employees |
| GET | /api/dexisphere-userend/automation-suggestions | Token | Suggestions |
| POST | /api/dexisphere-userend/automation-suggestions/scan | Token | Suggestions |
| POST | /api/dexisphere-userend/automation-suggestions/{id}/accept | Token | Suggestions |
| POST | /api/dexisphere-userend/automation-suggestions/{id}/dismiss | Token | Suggestions |
| GET | /api/dexisphere-userend/notifications | Token | Notifications |
| GET | /api/dexisphere-userend/notifications/unread-count | Token | Notifications |
| GET | /api/dexisphere-userend/notifications/settings | Token | Notifications |
| PUT | /api/dexisphere-userend/notifications/settings | Token | Notifications |
| POST | /api/dexisphere-userend/notifications/read-all | Token | Notifications |
| POST | /api/dexisphere-userend/notifications/{id}/read | Token | Notifications |
| DELETE | /api/dexisphere-userend/notifications/{id} | Token | Notifications |
| GET | /api/dexisphere-userend/inbox-assistant | Token | Inbox |
| PUT | /api/dexisphere-userend/inbox-assistant/{mailboxId} | Token | Inbox |
| POST | /api/dexisphere-userend/inbox-assistant/{mailboxId}/run | Token | Inbox |
| GET | /api/dexisphere-userend/inbox | Token | Inbox |
| GET | /api/dexisphere-userend/inbox/stats | Token | Inbox |
| GET | /api/dexisphere-userend/inbox/{id} | Token | Inbox |
| PUT | /api/dexisphere-userend/inbox/{id} | Token | Inbox |
| POST | /api/dexisphere-userend/inbox/{id}/send | Token | Inbox |
| POST | /api/dexisphere-userend/inbox/{id}/redraft | Token | Inbox |
| POST | /api/dexisphere-userend/inbox/{id}/dismiss | Token | Inbox |
| GET | /api/dexisphere-userend/senders | Token | Customers & campaigns |
| GET | /api/dexisphere-userend/capture-sources | Token | Forms |
| POST | /api/dexisphere-userend/capture-sources | Token | Forms |
| PUT | /api/dexisphere-userend/capture-sources/{id} | Token | Forms |
| DELETE | /api/dexisphere-userend/capture-sources/{id} | Token | Forms |
| GET | /api/dexisphere-userend/capture-sources/{id}/setup | Token | Forms |
| POST | /api/dexisphere-userend/capture-sources/{id}/test | Token | Forms |
| GET | /api/dexisphere-userend/captures | Token | Forms |
| GET | /api/dexisphere-userend/replies | Token | Replies |
| POST | /api/dexisphere-userend/replies/approve-many | Token | Replies |
| PUT | /api/dexisphere-userend/replies/{id} | Token | Replies |
| POST | /api/dexisphere-userend/replies/{id}/approve | Token | Replies |
| POST | /api/dexisphere-userend/replies/{id}/reject | Token | Replies |
| GET | /api/dexisphere-userend/sequences | Token | Sequences |
| POST | /api/dexisphere-userend/sequences | Token | Sequences |
| POST | /api/dexisphere-userend/sequences/draft | Token | Sequences |
| GET | /api/dexisphere-userend/sequences/{id} | Token | Sequences |
| PUT | /api/dexisphere-userend/sequences/{id} | Token | Sequences |
| DELETE | /api/dexisphere-userend/sequences/{id} | Token | Sequences |
| POST | /api/dexisphere-userend/sequences/{id}/activate | Token | Sequences |
| POST | /api/dexisphere-userend/sequences/{id}/pause | Token | Sequences |
| POST | /api/dexisphere-userend/sequences/{id}/enroll | Token | Sequences |
| GET | /api/dexisphere-userend/sequences/{id}/enrollments | Token | Sequences |
| POST | /api/dexisphere-userend/enrollments/{id}/stop | Token | Sequences |
| GET | /api/dexisphere-userend/newsletters | Token | Newsletters |
| POST | /api/dexisphere-userend/newsletters | Token | Newsletters |
| PUT | /api/dexisphere-userend/newsletters/{id} | Token | Newsletters |
| DELETE | /api/dexisphere-userend/newsletters/{id} | Token | Newsletters |
| POST | /api/dexisphere-userend/mailings/draft | Token | Newsletters |
| GET | /api/dexisphere-userend/mailings | Token | Newsletters |
| POST | /api/dexisphere-userend/mailings | Token | Newsletters |
| GET | /api/dexisphere-userend/mailings/{id} | Token | Newsletters |
| PUT | /api/dexisphere-userend/mailings/{id} | Token | Newsletters |
| DELETE | /api/dexisphere-userend/mailings/{id} | Token | Newsletters |
| POST | /api/dexisphere-userend/mailings/{id}/send | Token | Newsletters |
| POST | /api/dexisphere-userend/mailings/{id}/cancel | Token | Newsletters |
| POST | /api/dexisphere-userend/mailings/{id}/test | Token | Newsletters |
| POST | /api/dexisphere-userend/webhooks/automations/{token} | Public | Automations (webhook\_url) |
| POST | /api/dexisphere-userend/capture/{token} | Public | Forms (capture\_url) |
| POST | /api/dexisphere-userend/newsletters/subscribe/{token} | Public | Newsletters (subscribe\_url) |
| GET | /api/dexisphere-userend/apps/callback | Public | Connections (browser redirect, backend only) |

### Creativeklux (https://api.creativeklux.com)

| Method | Path | Auth |
| --- | --- | --- |
| GET | /api/creativeklux-userend/api-keys | Token |
| POST | /api/creativeklux-userend/api-keys | Token |
| DELETE | /api/creativeklux-userend/api-keys/{id} | Token |
| POST | /api/creativeklux-userend/connect/approve | Token |
| GET | /api/creativeklux-external/v1/me | Server only |
| GET | /api/creativeklux-external/v1/tools | Server only |
| POST | /api/creativeklux-external/v1/tools/{name} | Server only |
| POST | /api/creativeklux-external/v1/ask | Server only |
| GET | /api/creativeklux-external/v1/usage | Server only |
| POST | /api/creativeklux-external/v1/revoke | Server only |
| POST | /api/creativeklux-external/v1/token | Server only |

### Woxelo (https://api.woxelo.com)

| Method | Path | Auth |
| --- | --- | --- |
| GET | /api/woxelo-userend/autopilots/{autopilotId}/api-keys | Token |
| POST | /api/woxelo-userend/autopilots/{autopilotId}/api-keys | Token |
| DELETE | /api/woxelo-userend/api-keys/{id} | Token |
| POST | /api/woxelo-userend/connect/approve | Token |
| GET | /api/woxelo-external/v1/me | Server only |
| GET | /api/woxelo-external/v1/tools | Server only |
| POST | /api/woxelo-external/v1/tools/{name} | Server only |
| GET | /api/woxelo-external/v1/usage | Server only |
| POST | /api/woxelo-external/v1/revoke | Server only |
| POST | /api/woxelo-external/v1/token | Server only |

### Ebunode (https://api.ebunode.com)

| Method | Path | Auth |
| --- | --- | --- |
| GET | /api/ebunode-userend/ultragents/{ultragentId}/api-keys | Token |
| POST | /api/ebunode-userend/ultragents/{ultragentId}/api-keys | Token |
| DELETE | /api/ebunode-userend/api-keys/{id} | Token |
| POST | /api/ebunode-userend/connect/approve | Token |
| GET | /api/ebunode-external/v1/me | Server only |
| GET | /api/ebunode-external/v1/tools | Server only |
| POST | /api/ebunode-external/v1/tools/{name} | Server only |
| GET | /api/ebunode-external/v1/usage | Server only |
| POST | /api/ebunode-external/v1/revoke | Server only |
| POST | /api/ebunode-external/v1/token | Server only |

## Build checklist

Tick these off as they ship. Suggested order: the connect pages first (they unblock employees that need Creativeklux, Woxelo or Ebunode), then Inbox and Customers & campaigns (most visible to users), then the rest.

**Creativeklux**

- [ ] /connect/dexisphere consent page (sign-in return, brand and copilot pickers, Allow, Cancel)
- [ ] Settings › API keys (list, create with one-time key modal, revoke, Dexisphere badge)

**Woxelo**

- [ ] /connect/dexisphere consent page (autopilot picker, Upgrade on 422)
- [ ] Autopilot › API keys tab

**Ebunode**

- [ ] /connect/dexisphere consent page on app.ebunode.com (Ultragent picker, Upgrade on 422)
- [ ] Ultragent › API keys tab

**Dexisphere**

- [x] Remove Social media and Ads tabs, screens and calls
- [ ] Sidebar groups Autopilot and Customers & campaigns, with badges
- [x] Connections page: three app cards with Connect, the ?connected / ?connect\_error landing, usage, Disconnect, "Use an API key instead"
- [x] Connections page: Connect any API list, form, test, notes
- [ ] Automations list with Describe box and Suggested strip
- [ ] New automation (chat + plan + flow chart, Test, Turn on, webhook URL)
- [ ] Automation detail (chart with step stats, Change it, Runs, Versions, Plan, error banner)
- [ ] Run detail with polling and Replay
- [ ] Fixes
- [ ] Value
- [ ] Flow chart component (all step types including http and condition branches)
- [ ] Trigger forms for email.received and email.sorted in the builder
- [ ] Employees: Lindy-style hire grid with missing-connection buttons, list, detail, Run shift now, Let go
- [ ] Suggestions full list with tabs and Look now
- [x] Bell, Notifications page, Settings › Notifications
- [x] Inbox assistant setup per mailbox
- [x] Inbox list, filters, stats card, email detail with Send / Rewrite / Category / No reply needed
- [x] Mailboxes page: SMTP fields for Other, assistant\_on pill
- [x] Forms: list, create/edit, connect screen with Apps Script, Send a test, captured list
- [x] Replies: approval queue, bulk approve, placeholder highlighting
- [x] Sequences: list, builder, Write it for me, switch on/pause, People tab, add people
- [x] Newsletters & one-sends: newsletter form, signup URL + embed snippet, editor with AI draft, test, send/schedule, history, cancel
- [x] Unsubscribe page at app.dexisphere.com/api/unsubscribe/{track\_code}?email= (check it exists)
- [ ] Wording pass: "customer" everywhere, never "lead"; US$ with two decimals

**Test it end to end** (use a real Gmail with an app password and free Creativeklux, Woxelo and Ebunode accounts):

1. Connect all three apps from Connections; each lands back with ?connected=.
2. Hire a Social Media Manager and a Website & App Builder; run a shift for each.
3. Switch the inbox assistant on, send the Gmail a test email, and see it labeled with a draft in Gmail Drafts within 2 minutes.
4. Create a Google Form source, paste the script, submit the form, and approve the reply on Replies.
5. Put that customer on a two-step sequence, reply from their inbox, and see them move to replied.
6. Send a one-send test, then click the unsubscribe link in it.
