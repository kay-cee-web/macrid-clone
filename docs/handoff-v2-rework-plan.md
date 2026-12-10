# Handoff v2 rework plan

Dec 10, 2026 · Source: [docs/frontend-handoff-v2-2026-12-09.md](frontend-handoff-v2-2026-12-09.md)

**Status: all seven phases shipped on Dec 10, 2026** (commits `e712a8c`, `7a0b6d3`, `31d66a7`, `b994ab2`, `45ae46b`, `f11560e` and the phase 7 commit). Old `/autopilot/*` and `/customers/*` links redirect, as agreed.

v2 replaces the Dec 6–7 handoff. Nothing gets a page of its own any more. Everything moves into screens Dexisphere already has, and the sidebar goes back to Home, Agent hub, Workbench, Briefing, Meetings, Notes and Records.

The plan runs in seven phases. Each phase follows the same routine:
- Re-read the live payloads its screens use.
- Check only the files it touches.
- Commit and push to `main`, then tick v2's Build checklist.

Phase 1 removes everything that now returns 404. After that, the order follows v2's "screens users touch most first".

| Phase | What ships | v2 checklist items |
| --- | --- | --- |
| 1 | Remove what v2 drops | Stop and remove…; Records: Social media and Ads (already done) |
| 2 | Briefing: drafts and action buttons | Briefing |
| 3 | Workbench role cards and the Set up dialog | Workbench › Workflows |
| 4 | Agent hub runs line, agent Workflows tab, Records › Schedules | Agent hub; Agent › Workflows; Records › Schedules |
| 5 | Connectors: Netsprin apps and Any API | Connectors |
| 6 | Records › Campaigns and Records › Customers (Forms) | Records › Campaigns; Records › Customers |
| 7 | Settings sections, wording pass, full checks | Settings; Wording pass |

## Phase 1: Remove what v2 drops

The goal is that no screen calls a removed route.

- **Sidebar:**
  - Remove the Autopilot and Customers & campaigns groups (`NAV_GROUPS`).
  - Remove the count badges (`lib/ui/navBadges.ts`, `useNavBadges`, the badge on `NavLink`, the dot on the rail).
- **Notifications:**
  - Remove the bell from the sidebar, the rail and the phone header.
  - Remove the `/notifications` page.
  - Keep Settings › Notifications.
- **Pages to delete:** everything under `/autopilot/*`:
  - automations, the builder, automation detail, runs
  - fixes, value, suggestions
  - employees and hire
  - connections
  - the inbox list and email page
- **Kept for re-homing in later phases** (their routes still work):
  - Inbox assistant setup
  - Forms, captures, sequences, newsletters and mailings
  - Run step rows, the sender picker, `PlaceholderNote`, `MergeTagChips`, `ScheduleField`, `CopyField`, `SwitchField`
- **Services:**
  - Delete the callers of removed routes: `employees`, `value`, the suggestions list and scan, `apps`, `/automation-connections`, the notification list and unread count, `GET /inbox` and `/inbox/stats`, the automations list, draft and revise.
  - Keep the single-item and action calls that later phases need.
- **Connectors:**
  - Drop the old "apps" group that reads `/automation-connections/presets` and `/apps/usage`. Both now return 404 and leave an error line on Plugins.
  - Phase 5 brings the apps back through `/connectors`.
- **Agent lists:**
  - Undo the employee-agent filter (`useListedAgents`). Role agents are normal agents in v2.
- **Old links:**
  - Redirect `/autopilot/*` to Briefing or Records › Schedules, so links in emails and chat already sent don't 404.
  - Redirect `/customers/*` to the matching Records tab.
  - This needs your OK (see Open questions).

## Phase 2: Briefing — drafts and action buttons

Briefing becomes the one place for everything that needs the user.

- **Needs you items:**
  - A `draft` shows as an editable subject and body. With `has_placeholder`, the bracketed words are highlighted and the card says "Fill in […] before sending".
  - `actions` become buttons; `primary` is the filled one.
- **One action runner** for every button:
  - `link` → navigate.
  - `asks: "instruction"` → ask for a short instruction, then send it.
  - `sends_draft` → send the edited subject and body.
  - `reply_approval` → `PUT /replies/{ref}` first when the draft was edited.
  - Everything else → `method` + `path`.
  - Show `message` as a toast. A 422 keeps the card and shows its message.
  - Reload with `?refresh=1` after every action.
- **New kinds:**
  - `inbox_reply`: Send · Rewrite · No reply needed.
  - `reply_approval`: Approve & send · Reject.
  - `automation_fix`: Approve fix · Keep paused.
  - `automation_stopped`: Turn back on · Open.
- **Worth knowing:** suggestions get "Automate it" (`/automation-suggestions/{id}/accept`) and "Not useful" (`…/dismiss`).
- **Refresh:** every 5 minutes instead of hourly. The pulse labels come from the API ("new customers").
- **Reused:** `PlaceholderNote`, and the instruction box from the old inbox Rewrite.

## Phase 3: Workbench role cards and the Set up dialog

Fifteen role cards join the workflow cards, with the same style and the same category filters.

- **Data:** `GET /workbench/roles`. Its `category` values already match our filters.
- **Card:**
  - Eyebrow, the Ready / Partly badge, the title and about text, and three ✓ outcomes.
  - Under the card: the label, a "Role" tag and **Set up**.
- **Fix button:** when `missing` is not empty, Set up becomes the fix:
  - Connect Creativeklux → the connectors modal.
  - Connect a mailbox → Settings › Mailboxes.
  - Connect payments → the existing payments connect.
- **Set up dialog:**
  - Title "Set up a/an {label}", name, "Anything extra for them to do" (required for Custom), Mon–Sun days and a time.
  - Footnote: "Reports to you on WhatsApp after each run."
  - Submits to `POST /workbench/roles/{role}/start`, toasts `message` and opens `/agents/{id}`. A 422 shows the fix button.
- **Reused:** `ScheduleField`, `MissingNeeds` (pointed at the new pages) and `scheduleWords`. The rest of the employees code goes.

## Phase 4: Agent hub, the agent's Workflows tab and Records › Schedules

Both screens share one code path for actions.

- **Agent hub:**
  - A role tag beside the name (`role_label`).
  - A green "Runs Weekdays 8:00" line, plus " · 1 more" when `ongoing.count` is more than 1.
  - The category filter can place role agents by `role`.
- **Shared actions** (one service and one hook):
  - `GET /schedules?status=&agent_id=`
  - `POST /schedules/{kind}/{id}/pause|resume|run`
  - `DELETE /schedules/{kind}/{id}` after a confirm
  - "Run" on an `automation` is slow (20–60 s) and shows `reply`. On an event flow it answers 422 with when it runs.
- **Agent › Workflows:**
  - Rows from `GET /agents/{id}/automations`: icon, name, `when`, next run, status pill, Run now, an on/off switch.
  - A "Steps and history" fold:
    - `automation`: the prompt as "What it does".
    - `flow`: the summary and steps as a numbered list, recent runs, a run's steps, Replay and Test.
  - A header button "Tell {name} what to change" opens Chat.
  - There is no edit form.
- **Records › Schedules:**
  - One table of everything that runs across agents: Name, Agent, When, Next run, Status, Actions.
  - Filter chips: All / On / Paused / Stopped.
  - Caption: "To change what it does, tell the agent in chat."
- **Removed:**
  - the old scheduled-task cards and their edit modal
  - the per-agent reads behind Schedules
  - the flow chart (v2 asks for a plain numbered list)

## Phase 5: Connectors — Netsprin apps and Any API

Creativeklux, Woxelo, Ebunode and "Any API" become entries in the existing connector catalogue. They show on Plugins, in "Add a connector" and in "Connectors that could help".

- **Data:** `GET /connectors` now returns category `apps` ("Netsprin apps & APIs", shown first) and `tokens_per_dollar`.
- **Connect:** `GET /connectors/{app}/redirect` → popup → `{source: "dexisphere-connector", ok, message}`. This is the same flow as Google, so the existing OAuth popup works as is.
- **Connected card:** "12,480 tokens this month · $3.12". Disconnect = `DELETE /connectors/{key}`.
- **Any API:** a manager on `/connectors/apis` showing only rows with no `preset`: list, add, edit, test, delete. It reuses the old Connect any API form, row and test dialog with the new paths.
- **Chat:** "Connectors that could help" offers Creativeklux for posts and ads, Woxelo for websites and funnels, and Ebunode for apps.
- **Removed:** the static apps family, `AppActions`, and the same-tab connect landing, which the popup replaces.

## Phase 6: Records › Campaigns and Records › Customers

- **Campaigns sub-tabs:** Email campaigns (existing) · Sequences · Newsletters · One-sends.
  - The sequence builder, newsletters, the mailing editor and history move here from `/customers/*`.
- **Customers:**
  - A **Forms** button opens the forms manager: list, add/edit, the connect screen with the script, Send a test, delete.
  - A **From forms** view lists captures with score pills and the answers on expand.
- **Removed:**
  - the `/customers/forms|replies|sequences|newsletters` pages
  - the Replies page (approvals now live in Briefing)
  - `/customers` itself stays as the redirect to Records › Customers

## Phase 7: Settings, wording pass and full checks

- **Settings › Inbox assistant:** a new section with the per-mailbox setup moved from `/autopilot/inbox/setup`.
- **Settings › Notifications:** master Email and Chat switches, "Send emails to", and the events table with Email and Chat columns only (in-app is now Briefing).
- **Settings › Mailboxes:** a new section reusing the mailboxes list, with the "Assistant on" tag linking to Inbox assistant and the SMTP fields for Other (IMAP).
- **Wording pass:** "customer", never "lead"; US$ with two decimals.
- **Wrap-up:**
  - Full workspace check (`check-no-deps --all`).
  - Rewrite AGENTS.md's handoff notes for v2.
  - Run v2's end-to-end test on the test account.

## Open questions

- **Design:** v2's design source is the clickable prototype "Dexisphere Screen Changes". Is there a link? Without it, the screens follow the current app's look.
- **Old links:** should `/autopilot/*` and `/customers/*` redirect (recommended), or simply go away?
- **Backend:** `/schedules` returns `when` as "Mons 9:00" instead of "Mon 9:00". It goes in the backend issues doc in phase 4.
