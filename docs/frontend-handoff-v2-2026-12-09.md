# Frontend Handoff v2: Changes to Existing Dexisphere Screens

2026-12-09 · @dev

## Start here

**This doc replaces "Frontend Handoff — Everything Built Dec 6–7, 2026".** That one described new pages (Automations, Employees, Inbox, Connections, Customers & campaigns) that will not exist. Everything new now goes inside screens Dexisphere already has. **The sidebar does not change:** Home, Agent hub, Workbench, Briefing, Meetings, Notes, Records.

The design for every change is the clickable prototype "Dexisphere Screen Changes" (each change carries a small "Changed: …" label). This doc says what each screen calls and shows. The backend is live.

**How Dexisphere works (build everything to fit this):**

- Everything happens under an agent. Starting a chat creates one. The agent is the "employee"; it has a name (Michael, Kingsley…).
- An agent works in two ways. **Now:** "find me customers" is done and finished. **Ongoing:** "every morning find me customers" or "when someone pays, send the guide" becomes an automation the agent keeps running.
- Workbench cards are ready-made work. Picking one and naming it creates an agent that is already at work.
- Ongoing work is created by talking to the agent. There is no builder screen. Users see and control it on the agent's Workflows tab and in Records › Schedules.

**Base URLs and rules (unchanged):**

| App | Base URL |
| --- | --- |
| Dexisphere | https://api.dexisphere.com/api/dexisphere-userend |
| Creativeklux | https://api.creativeklux.com/api/creativeklux-userend |
| Woxelo | https://api.woxelo.com/api/woxelo-userend |
| Ebunode | https://api.ebunode.com/api/ebunode-userend |

- Same Bearer token as today. Never send a user or account id.
- `status` false → show `message` as written. 404 not found, 422 rule or input problem.
- Lists are newest first. Dates are `YYYY-MM-DD HH:MM:SS` UTC; show them in the user's timezone. Money in US$ with two decimals.
- Always "customer", never "lead", in every label and message.
- Slow AI calls (5–60 s) are marked. Show a working state and never retry on your own.

**Tokens:** 4,000 Dexisphere tokens = US$1. Work done in Creativeklux, Woxelo or Ebunode for a Dexisphere user is charged in Dexisphere tokens at that rate.

## Do not build, and remove

Stop any work started from the old doc on these. Their routes are gone and return 404.

| Do not build | Where it lives instead |
| --- | --- |
| Autopilot sidebar group, Automations page, "Describe what you want automated" builder, flow-chart builder | Users ask the agent in chat. The agent's Workflows tab and Records › Schedules show the result. |
| Fixes page, Value page | Fixes are in Briefing › Needs you. The weekly summary arrives by chat and email. |
| Employees page, hire grid, shift reports | Role cards in Workbench › Workflows create a named agent. |
| Connections page (app cards, Connect any API) | The existing connectors (agent Plugins tab and "Connectors that could help"). |
| Suggestions strip and list | Briefing › Worth knowing. |
| Notification bell, Notifications page | Alerts show in Briefing and go to chat and email. Only the settings remain, in Settings. |
| Inbox page and email detail page | Waiting emails are in Briefing › Needs you. Setup is in Settings › Inbox assistant. |
| Customers & campaigns sidebar group (Forms, Replies, Sequences, Newsletters pages) | Records › Customers (with Forms), Records › Campaigns, and Briefing for approvals. |

**Remove from the existing app:** the Social media and Ads tabs in Records, and any call to `/social/*` or `/ads/overview`. Posting and ads happen in Creativeklux.

**Routes removed:** `/employees*`, `/automation-connections*`, `/automation-suggestions` (list) and `/automation-suggestions/scan`, `/value`, `/apps/{preset}/connect`, `/apps/usage`, `/automations` (list), `/automations/catalog`, `/automations/draft`, `/automations/{id}/revise`, `GET /notifications`, `/notifications/unread-count`, `/notifications/read-all`, `/notifications/{id}/read`, `DELETE /notifications/{id}`, `GET /inbox`, `/inbox/stats`.

**Still valid from the old doc:** the `/connect/dexisphere` consent page and the API keys screen in Creativeklux, Woxelo and Ebunode. One change: the page now opens in a popup (see the Creativeklux, Woxelo, Ebunode section).

## Workbench › Workflows: role cards

Fifteen role cards join the existing workflow cards, in the same card style and the same category filters. Picking one asks for a name and creates an agent that is already at work. This replaces "hiring an employee".

**Load:** `GET /workbench/roles` → `{roles: [{role, label, default_name, category, about, outcomes[3], needs[], missing[], ready, default_schedule:{days, hour, minute}, needs_duties}]}`.

**Card:**

- Eyebrow = `category` (one of your existing filters: Customer sourcing, Page building, Message sending, Creative, Social media, Research, Work productivity, Business growth, Money handling; `custom` is "Custom").
- Badge = `ready`: "ready" → ✓ Ready, "partly" → ◌ Partly (your existing badge).
- Title = `label`, body = `about`, then the three `outcomes` as ✓ lines.
- Under the card: `label`, a small "Role" tag, and a **Set up** button.
- When `missing` is not empty, the button becomes the fix instead, e.g. "Connect Creativeklux" (opens the agent's Plugins tab or the connectors modal), "Connect a mailbox" (Settings › Mailboxes), "Connect payments" (existing payments connect). `missing[]` holds the sentences to show.
- Sort and filter role cards together with the existing cards.

**Set up dialog:**

- Title: "Set up a Data Analyst" ("an" before a vowel).
- Name: prefilled with `default_name`.
- "Anything extra for them to do" (optional; required when `needs_duties` is true).
- Days: Mon–Sun toggles (1 = Monday … 7 = Sunday), prefilled from `default_schedule.days`.
- Time: prefilled from `default_schedule.hour` and `minute`, in the user's timezone.
- Footnote: "Reports to you on WhatsApp after each run."
- Button **Create agent** → `POST /workbench/roles/{role}/start` with `{name, duties?, schedule:{days, hour, minute}}`.
- 201 → `{message, agent:{id, name, role, label, schedule, summary}}`. Show `message` as a toast and open the new agent (`/agents/{id}`). `summary` reads like "Mon, Wed, Fri 9:00".
- 422 → show `message`; when `missing` comes back, show the fix button.

The new agent is a normal agent: it appears in Agent hub and Recents, and chats like any other. Its routine is on its Workflows tab.

**In chat** the same thing happens without the dialog. "Run my inbox and prepare me for meetings" makes the current agent take that routine on. "Set up Michael as my sales rep" creates a new agent. Nothing to build for this.

## Agent hub: role and "runs" line

`GET /agents` now returns two more fields on each agent. Add them to the existing cards; nothing else changes.

| Field | Shape | Show |
| --- | --- | --- |
| `role` / `role_label` | e.g. `data_analyst` / "Data Analyst", or null | A small tag beside the name when not null |
| `ongoing` | `{count, summary}`, e.g. `{count: 2, summary: "Weekdays 8:00"}` | A green line under the description: "Runs Weekdays 8:00", plus " · 1 more" when `count` > 1. Nothing when `count` is 0. |

The category filter on Agent hub can use `role` to place role agents in the matching category.

## Agent page › Workflows tab

The existing Workflows tab lists everything this agent runs on its own: role routines, scheduled prompts, and step-by-step automations it built in chat. Users control them here. To change what one does, they tell the agent in Chat; there is no edit form.

**Load:** `GET /agents/{agentId}/automations` → `{automations: […]}`, newest first. Each row has every column of the automation plus three new fields:

| Field | Values | Use |
| --- | --- | --- |
| `kind` | `automation` (runs on a clock; role routines too) or `flow` (step by step, starts on an event or a clock) | Which actions apply |
| `when` | "Mon, Wed, Fri 9:00", "Weekdays 8:00", "When a payment event comes in" | Second line under the name |
| `status` | `active`, `paused`, `draft`, `error` | Pill: On (green), Paused (amber), Draft (grey), Stopped (red) |

Other fields to show: `name`, `next_run_at`, `last_run_at`, `run_count`, `last_error` (red line when set), `deliver_to` (`owner` = "Reports to you on WhatsApp").

**Row:** icon, name, `when`, next run, status pill, **Run now**, an on/off switch, and a "Steps and history" fold.

**Actions.** Use the same endpoints as Records › Schedules, so one code path serves both screens:

| Action | Call |
| --- | --- |
| On/off | `POST /schedules/{kind}/{id}/pause` or `/resume` |
| Run now | `POST /schedules/{kind}/{id}/run`. For `automation` it runs right away and is slow (20–60 s): show a working state, then `reply`. For a `flow` on an event it returns 422 with a message saying when it runs: show it. |
| Delete | `DELETE /schedules/{kind}/{id}` after a confirm |

**Steps and history fold:**

- `automation`: show `prompt` as "What it does" (read-only) and the schedule.
- `flow`: `GET /automations/{id}` → `automation.summary[]` (plain-language plan lines, show as a numbered list) and `steps[]`. `GET /automations/{id}/runs` → recent runs (status, started, finished). A run opens `GET /automation-runs/{runId}` with its steps; **Replay** = `POST /automation-runs/{runId}/replay`; **Test** = `POST /automations/{id}/test` (sends nothing).
- A plain numbered list of steps is enough. No flow-chart editor.

A header button "Tell {name} what to change" switches to the Chat tab.

## Connectors: Netsprin apps in one click

Creativeklux, Woxelo, Ebunode and "Any API" are now entries in the existing connector catalogue. They show wherever connectors show today: the agent's Plugins tab, the "Add a connector" modal, and the "Connectors that could help" card in chat.

**Load:** the existing `GET /connectors`. It now also returns:

- A category `apps` → "Netsprin apps & APIs". Show it first.
- `tokens_per_dollar` (4000).
- Four entries with `category: "apps"`:

| key | auth | Card text | Extra fields when connected |
| --- | --- | --- | --- |
| creativeklux | oauth | Design ad and social creatives, schedule and publish posts, run ads. | `connection_id`, `tokens_this_month`, `usd_this_month`, `last_used_at`, `needs_action`, `error` |
| woxelo | oauth | Build and change websites, mobile apps and sales funnels. | same |
| ebunode | oauth | Build, change and publish apps, software and games. | same |
| custom_api | custom_api | Add any HTTPS API once, then ask your agent to use it. | `count` (number of APIs) |

**Connect** works exactly like Google and Outlook today:

1. Call the entry's `connect` path (`GET /connectors/creativeklux/redirect`) → `{auth_url}`.
2. Open `auth_url` in a popup. It is the app's own consent page. The user signs in or creates a free account there, then clicks Allow.
3. The popup closes itself and posts `{source: "dexisphere-connector", ok, message, service}` to the opener, the same message the Google popup sends. Show `message` as a toast and reload `GET /connectors`.

**Connected card:** "Connected" plus "12,480 tokens this month · $3.12". **Disconnect** = the existing `DELETE /connectors/{key}`, which also switches the key off in the app.

**Any API** opens a small manager (list plus add form) on `/connectors/apis`:

| Call | Body / returns |
| --- | --- |
| `GET /connectors/apis` | `{connections: [{id, name, base_url, auth_type, auth_name, has_secret, docs_url, notes, is_active, last_error, last_used_at, created_at, preset}]}`. Show only rows where `preset` is null. |
| `POST /connectors/apis` | `{name, base_url (https), auth_type: none\|bearer\|header\|query\|basic, auth_name?, secret?, docs_url?}` → 201 `{connection}` |
| `PUT /connectors/apis/{id}` | Any of the above plus `is_active`. Send `secret` only when the user typed a new one; show "•••• saved" when `has_secret`. |
| `POST /connectors/apis/{id}/test` | `{method?: GET\|POST, path?}` → `{message, response:{status, body}}` |
| `DELETE /connectors/apis/{id}` | Automations using it pause and ask the user |

**"Connectors that could help" card in chat:** offer Creativeklux, Woxelo or Ebunode with **Connect** (the popup above) next to the existing Slack and Jira **Add key** rows, when the conversation is about posts or ads, websites or funnels, or apps.

## Briefing: approvals, waiting emails and fixes

Briefing is the one place for everything that needs the user. The existing `GET /briefing` returns four more kinds of "Needs you" item, plus buttons for each. It refreshes every 5 minutes now instead of hourly; after any action, reload with `GET /briefing?refresh=1`.

**Response (unchanged shape):** `{greeting, briefing:{pulse[], needs[], needs_more, today, know[], empty, built_at}}`. The pulse label "new leads" is now "new customers".

**A needs item** keeps its existing fields (`source, kind, ref, title, body, why, weight, link?`) and may add:

- `draft`: `{to, subject, body, has_placeholder}`. Show it as an editable subject and body inside the card. When `has_placeholder` is true, highlight the [bracketed] words and say "Fill in […] before sending".
- `actions`: `[{label, method?, path?, primary?, sends_draft?, asks?, link?}]`. Render one button per action; `primary` is the filled indigo button.

**How to run an action:**

1. `link` → navigate there, no call.
2. `asks: "instruction"` → ask for a short instruction first ("make it shorter"), then call with `{instruction}`.
3. `sends_draft` → call with the edited `{subject, body}`.
4. On a `reply_approval` item, if the user edited the draft, first `PUT /replies/{ref}` with `{subject, body}`, then call the action.
5. Otherwise call `method` + `path` with no body. All paths are under the Dexisphere base URL.
6. Show the response `message` as a toast. On 422 (a placeholder left, sending failed) keep the card and show `message`.
7. Reload with `?refresh=1`.

**The new kinds:**

| kind | Card | Buttons from `actions` |
| --- | --- | --- |
| `inbox_reply` | An email the inbox assistant sorted that needs a reply or a human. `source` = "Inbox · Billing", body = summary plus the reason when flagged, `draft` = the reply saved in Gmail Drafts | Send · Rewrite · No reply needed |
| `reply_approval` | A first reply to a new customer from a form, or a sequence email, waiting for a yes. `draft` = the email | Approve & send · Reject |
| `automation_fix` | A step failed and Dexisphere proposes a fix | Approve fix · Keep paused |
| `automation_stopped` | An automation stopped after failing several times | Turn back on · Open (links to the agent's Workflows tab) |

Existing kinds (task, deal, reply, appointment, watch) keep their existing buttons.

**Worth knowing** items are `{tone, text}` as before. Two new ones:

- "14 emails got a reply on their own this week." (text only)
- A suggestion: `{kind: "suggestion", ref, text, actions:[Automate it, Not useful]}`. "Automate it" builds the automation on the user's agent, which confirms the plan in chat before it runs. Show its `message`, and offer to open the agent.

## Records: Schedules, Campaigns, Customers

Three existing Records tabs get new content. **Remove the Social media and Ads tabs.**

### Records › Schedules

One table of everything that runs on its own across all agents: role routines, scheduled prompts, step-by-step automations and scheduled tasks.

**Load:** `GET /schedules?status=&agent_id=&page=&per_page=` → `{schedules:[…], page, last_page, total}`, newest first.

**Row:** `{kind, id, name, agent_id, agent_name, when, status, next_run_at, last_run_at, run_count, last_error, created_at, actions[]}`, where `kind` is automation, flow or task.

| Column | From |
| --- | --- |
| Name | `name`; `last_error` as a red second line when set |
| Agent | `agent_name`, linking to `/agents/{agent_id}` (Workflows tab) |
| When | `when` (a task shows its cron as given) |
| Next run | `next_run_at`, or — |
| Status | `active` On, `paused` Paused, `draft` Draft, `error` Stopped |
| Actions | Buttons from `actions[]`: pause, resume, run, delete |

- Filter chips: All, On (`status=active`), Paused, Stopped (`status=error`).
- Actions: `POST /schedules/{kind}/{id}/pause|resume|run` and `DELETE /schedules/{kind}/{id}` (confirm first). "Run" on an `automation` is slow (20–60 s); on an event flow it returns 422 with a message saying when it runs.
- Caption: "To change what it does, tell the agent in chat."

### Records › Campaigns

The existing email campaigns stay. Add sub-tabs: **Email campaigns** (existing) · **Sequences** · **Newsletters** · **One-sends**. Agents can create all of these from chat too.

**Sender picker** (every form that sends): `GET /senders` → `{mailboxes:[{type, id, email, detects_replies}], mail_accounts:[{type, id, email, name, detects_replies}]}`. Send the choice as `sender_mailbox_id` or `sender_mail_account_id`. For an SMTP account, show "Replies can't be detected with this sender". Help text: about 20 emails a minute and 400 a day per sender, within the plan's allowance; unsubscribed people are always left out.

**Sequences:**

- List `GET /sequences`: name, status (draft, active, paused), and `enrolled_count`, `active_count`, `replied_count`, `sent_count`.
- Builder: one card per step with a wait (`delay_days` 0–90, `delay_hours` 0–23), who it goes to (`send_if`: no_reply (default), replied, always), `subject`, `body`, and `ai_personalize` (1 token per email). Merge-tag chips: `{{first_name}}`, `{{name}}`, `{{company}}`, `{{email}}`.
- Save with `POST /sequences` or `PUT /sequences/{id}`: `{name, description?, steps[], require_approval, sender_*}`.
- "Write it for me": `POST /sequences/draft {goal, steps?}` (slow) returns a saved draft to open in the builder.
- Switch on with `POST /sequences/{id}/activate`, pause with `/pause`. Switching on is refused while a step has a [placeholder] and approval is off: show the message.
- People: `GET /sequences/{id}/enrollments?status=`, Stop = `POST /enrollments/{id}/stop`. Add people with `POST /sequences/{id}/enroll` and one of `{list_id}`, `{lead_ids:[]}` or `{people:[{email, name}]}` → `{added, skipped}`.

**Newsletters:** `GET/POST /newsletters`, `PUT/DELETE /newsletters/{id}`, with fields `name, about, list_id?, sender_*, is_active`. Show `subscribers`, `issues`, and `subscribe_url` with Copy and an embed snippet (a form that POSTs `email` and `name` to `subscribe_url`).

**Issues and one-sends** (both are mailings):

- An issue is `POST /mailings` with `newsletter_id`. A one-send is `POST /mailings` with `list_id` and no newsletter.
- Fields: `subject, body` (merge tags work), `sender_*`.
- Write with AI: `POST /mailings/draft {newsletter_id?, topic}` → `{subject, body}` (slow).
- Test: `POST /mailings/{id}/test {email?}`. Send now or schedule: `POST /mailings/{id}/send {at?}`. Cancel: `POST /mailings/{id}/cancel`.
- History: `GET /mailings?kind=newsletter|one_send&newsletter_id=&status=`, showing status, recipients, `sent_count`, `failed_count`, `suppressed_count`. Edit and delete only while draft.

### Records › Customers and Forms

The existing Customers list stays. Add:

- A **Forms** button opening the forms manager (below).
- A **From forms** view showing `GET /captures?source_id=&score=&status=&search=`: name, email, company, source, score pill (High green, Medium amber, Low grey) with `score_reason`, status, and the form answers (`fields`) on expand.
- Statuses: new, scored, awaiting_approval, replied, no_reply, duplicate, invalid, failed. Replies to approve are in Briefing.

**Forms manager:**

- List `GET /capture-sources`: name, kind, `captured_count`, `last_captured_at`, a Sheet link (`sheet_url`), on/off (`is_active`), and `last_error` in red.
- Add or edit with `POST /capture-sources` or `PUT /capture-sources/{id}`:
    - Name and kind (google_form, typeform, tally, jotform, website, webhook).
    - `list_id` (empty creates a list).
    - "Who is a good customer" (`about`).
    - `reply_enabled`, `reply_instructions`, `approval_required` (on by default).
    - Sender.
    - `follow_up_sequence_id` and `follow_up_scores` ("high,medium").
    - `sheet_enabled`.
- Connect screen: `GET /capture-sources/{id}/setup` → `{capture_url, steps[], script}`. Show the URL with Copy and the numbered steps; for Google Forms show `script` with Copy. **Send a test** = `POST /capture-sources/{id}/test`.
- Delete: `DELETE /capture-sources/{id}`.

## Settings: Inbox assistant, Notifications, Mailboxes

Three sections in the existing Settings (gear at the bottom of the sidebar).

### Inbox assistant (per mailbox)

It sorts every new email (Sales, Support, Billing, Partnerships, Jobs, Others, or the user's own), labels it in Gmail, saves a reply in Gmail Drafts, and sends on its own only for the categories the user picks. Waiting emails show in Briefing.

**Load:** `GET /inbox-assistant` → `{mailboxes:[{mailbox_id, email, provider, is_gmail, can_label, can_send, smtp, is_active, last_error, last_run_at, waiting, settings}], categories, tones}`.

**Save:** `PUT /inbox-assistant/{mailboxId}` with any of:

- `enabled`, `about` ("About your business": facts replies may use), `tone` (from `tones`), `signature`, `sender_name`.
- `apply_labels` (hide when `can_label` is false), `save_drafts`, `priority_label`, `review_label`, `skip_senders[]`.
- `categories: {key: {label, about, enabled, draft, auto_send, remove}}`, shown as a table: Category, What belongs in it, Draft replies, Send on its own, plus Add category.
- For an IMAP mailbox: `smtp_host`, `smtp_port`, `smtp_encryption`. Without them `can_send` is false: disable "Send on its own" and say why.

**Check now:** `POST /inbox-assistant/{mailboxId}/run`. Show `last_run_at`, and `last_error` in red.

### Notifications

Alerts show in Briefing. This section chooses what also goes to email and to chat (WhatsApp, Telegram or Slack).

- `GET /notifications/settings` → `{settings:{channels:{in_app, email, chat}, email_to, events:{<event>:{group, label, in_app, email, chat}}}, groups}`.
- Show a master Email and Chat switch, a "Send emails to" field, and a table of events by group with Email and Chat toggles. Use the labels from the response.
- Save only what changed with `PUT /notifications/settings`, e.g. `{events:{refund:{email:false}}}`.

### Mailboxes (existing)

`GET /mailboxes` now also returns `can_send`, `can_label` and `assistant_on` per mailbox. Show an "Assistant on" tag that links to Inbox assistant. For Other (IMAP), add SMTP host, port and encryption fields to the connect form; the provider list carries each provider's SMTP defaults.

## Creativeklux, Woxelo, Ebunode: consent page and API keys

The same as in the old doc, with one change: the consent page now opens in a **popup** from Dexisphere's connectors, not in the same tab.

**Page `/connect/dexisphere`** on app.creativeklux.com, app.woxelo.com and app.ebunode.com:

1. It opens with `?client=dexisphere&state=…&code_challenge=…&code_challenge_method=S256&redirect_uri=…`.
2. **Not signed in:** show the normal sign-in or sign-up (Google included). Store the full URL first and come back to it after sign-in; this must work inside a popup.
3. **Consent card:** Dexisphere logo → app logo, "Dexisphere wants to work in your {App} account", what it may do, and "Paid with your Dexisphere tokens. Your plan limits still apply."
4. Pickers: Creativeklux → brand (required with more than one) and copilot (optional). Woxelo → autopilot (optional; default "Use my newest autopilot"). Ebunode → Ultragent (optional; default "Use my newest Ultragent").
5. **Allow** → `POST /connect/approve` with `{client, state, code_challenge, redirect_uri}` plus the picker id (`brand_id` + `copilot_id?`, `autopilot_id?` or `ultragent_id?`) → `{redirect}` → `window.location = redirect`. Dexisphere closes the popup itself.
6. **Cancel** → `window.location = redirect_uri + '?error=cancelled&state=' + state`.
7. **422** → show `message`. When it says the plan has no room for another autopilot or Ultragent, add an Upgrade button.

| App | What it may do (consent text) |
| --- | --- |
| Creativeklux | Design ad and social creatives, schedule and publish posts, run ads |
| Woxelo | Build and change websites, mobile apps and sales funnels |
| Ebunode | Build, change and publish apps, software and games |

**API keys screen** (Creativeklux Settings › API keys per brand; Woxelo Autopilot › API keys; Ebunode Ultragent › API keys):

- List the keys: name, key_prefix…, last_used_at, use_count, and a "Dexisphere" badge when `paid_by` is dexisphere.
- Create shows `api_key` once in a modal with Copy and "You won't see this again" (20 keys at most).
- Revoke asks to confirm. Revoking the Dexisphere key disconnects Dexisphere.
- Empty state: "Connect from Dexisphere: open an agent's Plugins tab and click Connect on {App}."
- Routes in the route reference below.

Ebunode's page must be at exactly `https://app.ebunode.com/connect/dexisphere`. If the Ebunode frontend is on another domain, tell the backend.

## Route reference

Every route the screens above use, taken from the live routes file. Dexisphere paths are under `https://api.dexisphere.com/api/dexisphere-userend` with the user's token, unless marked Public.

### Dexisphere

| Method | Path | Screen |
| --- | --- | --- |
| GET | /agents (now with `role_label`, `ongoing`) | Agent hub |
| GET | /workbench/roles | Workbench |
| POST | /workbench/roles/{role}/start | Workbench set-up dialog |
| GET | /agents/{agentId}/automations | Agent › Workflows |
| POST | /agents/{agentId}/automations/{id}/run | Agent › Workflows (same as /schedules run) |
| PUT | /agents/{agentId}/automations/{id} | Existing; not needed by the new screens |
| DELETE | /agents/{agentId}/automations/{id} | Existing; same as /schedules delete |
| GET | /automations/{id} | Workflows › steps |
| DELETE | /automations/{id} | Same as /schedules delete for a flow |
| POST | /automations/{id}/activate | Same as /schedules resume for a flow |
| POST | /automations/{id}/pause | Same as /schedules pause for a flow |
| POST | /automations/{id}/test | Workflows › Test |
| GET | /automations/{id}/runs | Workflows › history |
| GET | /automation-runs/{runId} | Workflows › run |
| POST | /automation-runs/{runId}/replay | Workflows › run |
| GET | /automation-fixes | Optional list; fixes show in Briefing |
| POST | /automation-fixes/{id}/approve | Briefing |
| POST | /automation-fixes/{id}/reject | Briefing |
| GET | /schedules | Records › Schedules |
| POST | /schedules/{kind}/{id}/{action} (pause, resume, run) | Records › Schedules, Agent › Workflows |
| DELETE | /schedules/{kind}/{id} | Records › Schedules, Agent › Workflows |
| GET | /connectors (now with the `apps` category) | Connectors |
| GET | /connectors/{app}/redirect (creativeklux, woxelo, ebunode) | Connectors › Connect |
| DELETE | /connectors/{key} (existing) | Connectors › Disconnect |
| GET | /connectors/apis | Connectors › Any API |
| POST | /connectors/apis | Connectors › Any API |
| PUT | /connectors/apis/{id} | Connectors › Any API |
| POST | /connectors/apis/{id}/test | Connectors › Any API |
| DELETE | /connectors/apis/{id} | Connectors › Any API |
| GET | /briefing (new items and actions) | Briefing |
| POST | /automation-suggestions/{id}/accept | Briefing › Worth knowing |
| POST | /automation-suggestions/{id}/dismiss | Briefing › Worth knowing |
| GET | /inbox/{id} | Briefing (full email, optional) |
| PUT | /inbox/{id} | Briefing (change category or priority, optional) |
| POST | /inbox/{id}/send | Briefing |
| POST | /inbox/{id}/redraft | Briefing |
| POST | /inbox/{id}/dismiss | Briefing |
| GET | /replies | Optional list; approvals show in Briefing |
| PUT | /replies/{id} | Briefing (edited draft) |
| POST | /replies/{id}/approve | Briefing |
| POST | /replies/{id}/reject | Briefing |
| POST | /replies/approve-many | Optional bulk approve |
| GET | /senders | Campaigns, Forms |
| GET | /sequences | Records › Campaigns |
| POST | /sequences | Records › Campaigns |
| POST | /sequences/draft | Records › Campaigns |
| GET | /sequences/{id} | Records › Campaigns |
| PUT | /sequences/{id} | Records › Campaigns |
| DELETE | /sequences/{id} | Records › Campaigns |
| POST | /sequences/{id}/activate | Records › Campaigns |
| POST | /sequences/{id}/pause | Records › Campaigns |
| POST | /sequences/{id}/enroll | Records › Campaigns |
| GET | /sequences/{id}/enrollments | Records › Campaigns |
| POST | /enrollments/{id}/stop | Records › Campaigns |
| GET | /newsletters | Records › Campaigns |
| POST | /newsletters | Records › Campaigns |
| PUT | /newsletters/{id} | Records › Campaigns |
| DELETE | /newsletters/{id} | Records › Campaigns |
| POST | /mailings/draft | Records › Campaigns |
| GET | /mailings | Records › Campaigns |
| POST | /mailings | Records › Campaigns |
| GET | /mailings/{id} | Records › Campaigns |
| PUT | /mailings/{id} | Records › Campaigns |
| DELETE | /mailings/{id} | Records › Campaigns |
| POST | /mailings/{id}/send | Records › Campaigns |
| POST | /mailings/{id}/cancel | Records › Campaigns |
| POST | /mailings/{id}/test | Records › Campaigns |
| GET | /capture-sources | Records › Customers › Forms |
| POST | /capture-sources | Records › Customers › Forms |
| PUT | /capture-sources/{id} | Records › Customers › Forms |
| DELETE | /capture-sources/{id} | Records › Customers › Forms |
| GET | /capture-sources/{id}/setup | Records › Customers › Forms |
| POST | /capture-sources/{id}/test | Records › Customers › Forms |
| GET | /captures | Records › Customers › From forms |
| GET | /inbox-assistant | Settings › Inbox assistant |
| PUT | /inbox-assistant/{mailboxId} | Settings › Inbox assistant |
| POST | /inbox-assistant/{mailboxId}/run | Settings › Inbox assistant |
| GET | /notifications/settings | Settings › Notifications |
| PUT | /notifications/settings | Settings › Notifications |
| GET | /mailboxes (now with `can_send`, `can_label`, `assistant_on`) | Settings › Mailboxes |
| POST | /capture/{token} | Public: forms post here (`capture_url`) |
| POST | /newsletters/subscribe/{token} | Public: signup forms (`subscribe_url`) |
| POST | /webhooks/automations/{token} | Public: other apps start a flow |
| GET | /apps/callback | Public: the consent popup ends here. Never call it yourself. |

### Creativeklux, Woxelo, Ebunode

| Method | Path |
| --- | --- |
| POST | /api/creativeklux-userend/connect/approve |
| GET | /api/creativeklux-userend/api-keys |
| POST | /api/creativeklux-userend/api-keys |
| DELETE | /api/creativeklux-userend/api-keys/{id} |
| POST | /api/woxelo-userend/connect/approve |
| GET | /api/woxelo-userend/autopilots/{autopilotId}/api-keys |
| POST | /api/woxelo-userend/autopilots/{autopilotId}/api-keys |
| DELETE | /api/woxelo-userend/api-keys/{id} |
| POST | /api/ebunode-userend/connect/approve |
| GET | /api/ebunode-userend/ultragents/{ultragentId}/api-keys |
| POST | /api/ebunode-userend/ultragents/{ultragentId}/api-keys |
| DELETE | /api/ebunode-userend/api-keys/{id} |

The `/api/{app}-external/v1/*` routes are server to server. Never call them from a browser.

## Build checklist

In this order: removals first, then the screens users touch most.

**Dexisphere**

- [ ] Stop and remove anything built from the old doc: Autopilot pages, Employees, Connections page, bell, Inbox page, Customers & campaigns group
- [x] Records: remove the Social media and Ads tabs and their calls
- [ ] Briefing: render `draft` and `actions` on Needs you items; suggestions in Worth knowing; reload with `?refresh=1` after each action
- [ ] Workbench › Workflows: role cards with Ready / Partly and the fix button; the set-up dialog
- [ ] Agent hub: role tag and "Runs …" line
- [ ] Agent › Workflows: list with when, status, Run now, on/off, delete, and the steps and history fold
- [ ] Connectors: the "Netsprin apps & APIs" group, popup connect, usage line, Disconnect, Any API manager; Netsprin apps in "Connectors that could help"
- [ ] Records › Schedules
- [ ] Records › Campaigns: Sequences, Newsletters, One-sends sub-tabs
- [ ] Records › Customers: Forms manager and From forms view
- [ ] Settings: Inbox assistant, Notifications; Mailboxes SMTP fields and "Assistant on" tag
- [ ] Wording pass: "customer" everywhere, never "lead"; US$ with two decimals

**Creativeklux, Woxelo, Ebunode**

- [ ] `/connect/dexisphere` works inside a popup, including sign-in and sign-up
- [ ] API keys screen

**Test it end to end** (with a real Gmail app password and free Creativeklux, Woxelo and Ebunode accounts):

1. Workbench → Data Analyst → Set up as "Michael", Mon/Wed/Fri 9:00. Michael opens with the routine on his Workflows tab, and it is in Records › Schedules.
2. In Michael's chat: "every Monday at 8 email me last week's sales". It appears on his Workflows tab. Pause it from Records › Schedules and see it paused there too.
3. Plugins → Connect Creativeklux: the popup opens, sign in, Allow, the popup closes, and the card shows Connected.
4. Settings → Inbox assistant on. Email the mailbox; within a few minutes the email is in Briefing with its draft. Send it from there.
5. Add a Google Form in Records › Customers › Forms, submit it, and approve the reply in Briefing.
6. Make a two-step sequence, add that customer, reply from their inbox, and see them move to replied.
