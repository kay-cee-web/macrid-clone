<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project rules

## File length: 150 lines max

- No code file may exceed **150 lines**. This covers components, pages, hooks, utils, services, types and styles. Documentation (`.md`) is exempt.
- If a file is approaching the limit, split it before adding more: extract subcomponents, custom hooks, helpers, or constants into their own files.

## Reusability

- Write code to be reused. Before creating something new, check whether an existing component, hook, or util already does it, and extend that instead of duplicating it.
- Build UI from small, generic, prop-driven components (buttons, inputs, cards, modals, tables) in a shared `components/ui` layer. Feature components compose these.
- Keep API calls in a shared service layer (one place per resource), never inline `fetch` calls inside components.
- Put shared logic in custom hooks and pure helpers in `lib/`/`utils/`. Put shared types in `types/`.
- No hard-coded values that repeat: use constants, config, or design tokens.

## Conventions

- **Toasts:** always use **sonner**. Call `toast.success/error/warning/message` imported from `sonner`. The themed `<Toaster>` (`src/components/ui/Toaster.tsx`) is mounted once in the root providers. Don't build other alert or notification systems.
- **Colours:** use token utilities only (`bg-surface`, `text-muted`, `border-line`, `bg-accent`, `text-good`, …), defined in `src/app/globals.css`. Never use raw hex values or Tailwind palette colours (`zinc-500`) in components.
- **Fonts:** `font-display` (Bricolage Grotesque) for headings only, `font-sans` (Geist) for the interface, `font-mono` (Geist Mono) for machine values (codes, IDs, counts, model names).
- **Element defaults live in `src/app/base.css`** (imported by `globals.css`), not on every component. It puts back the hand cursor Tailwind v4's preflight takes off buttons, and covers `summary`, `select`, checkboxes, radios and `[role="button"|"tab"|"option"]` — so don't sprinkle `cursor-pointer` on controls. Anything clickable must be a real `<button>` or `<a href>`; no `onClick` on a `div`.
- **Folders (under `src/`):**
  - `components/ui` for the generic kit, `components/<feature>` for feature pieces, and `components/providers` for context providers.
  - `services` for API calls (one file per resource), `lib` for helpers, `hooks` for hooks, `types` for shared types.
- **API calls:** go through `api` from `src/lib/api/client.ts`. Check every response with `assertEnvelope` and turn errors into text with `extractApiError` (both in `src/lib/api/errors.ts`).

## Clone architecture (reuse these; don't rebuild them)

- **Auth:**
  - `AuthProvider` + `useAuth()` for the session.
  - `<AuthGate mode="guest|user|unverified">` handles every auth redirect.
  - Signing out emits the `logout` event (`src/lib/auth/events.ts`).
  - **The auth screens follow tapotik-ai's /login and /signup** (2026-10-06): `AuthShowcase` (headline, `ShowcaseQuotes`, `ShowcaseFacts` counted from the catalogues — never usage claims) beside `AuthCard`; `AuthBackdrop` (aurora + grid) spans the whole page and the form side frosts over it (`bg-ground/60 backdrop-blur-2xl`); gradient-pill submit (`Button variant="cta"`), `ThemeToggle` kept in the header. Login's "Remember me" → `signIn(token, { remember })`: unticked stores the token in sessionStorage, so `getToken`/`clearSession` read and clear both stores. Register has one password field (sent as `password_confirmation` too) with `PasswordStrength`, and a **required** licence code.
  - **`SocialAuth` (Google and Facebook) is live** (backend doc 2026-10-03), above the email form on both `LoginForm` and `RegisterForm` — one flow signs in and signs up. `useSocialSignIn` opens the popup, `fetchSocialAuthUrl` reads `GET /auth/{google|facebook}/redirect` → `{status: "success", auth_url}` (**on the userend group**; `/api/auth/...` 404s), and the callback page posts `{source: "dexisphere-auth", ok, token, new, message}` from the API's origin; the token goes to `signIn` and AuthGate redirects. A new user lands on package 7, already verified; an existing address is linked, not duplicated. **The callback posts only to `https://app.dexisphere.com`** (the backend's `FRONTEND_URL`), so on localhost the message is dropped and the popup just closes — test on the deployed app. These routes say `status: "success"|"error"` as strings, which `assertEnvelope` handles. `POST /auth/{provider}/token` (One Tap) exists but isn't used. `SocialMarks` holds the vendors' real logos; colours are `--logo-google-*` and `--logo-facebook` tokens.
- **Agents data:**
  - `src/services/agents.ts` and `src/services/chat.ts` hold the API calls.
  - The shared store is `src/lib/agents/store.ts`, read with `useAgents()` / `useAgent(id)`. It resets on logout.
  - Change agents only through `src/lib/agents/actions.ts`: create, update, setSending, delete, clone, startConversation, leaveAgent, mergeAgentLocally. Updates show immediately and roll back if the request fails.
  - `src/lib/agents/attachments.ts` appends image URLs for chat and splits them back out of history.
- **Static data:** idea catalogue in `src/data/ideas` (`ideasFor`, `readinessOf`), one file per category. Platforms in `src/data/platforms.ts`; each category's icon and tint in `src/data/ideas/covers.ts` (`COVERS`).
  - **A platform is served by connectors** (`PLATFORMS[id].connectors`, the usual one first): email is Gmail, Outlook or SMTP; calendar is Google Calendar or Outlook. Tag an idea with every service it really needs, blocked ones included (`jira`, `slack`, `bank`…), because the tag is what draws its logo.
  - **Categories are headings, not Macrid area names** (`src/types/idea.ts`): Customer sourcing, Page building and Message sending are Prospect Finder, Funnels and Outreach — the files keep the area names (`prospecting.ts`, `funnels.ts`, `outreach.ts`). Then Creative, Social media (`social.ts`), Media, Research, Work productivity (`work.ts`), Business growth (`growth.ts`), Money handling (`money.ts`), Corporate, Education and Reminders — 13 in all.
  - **There are no Deliverability or Analytics categories** (removed 2026-10-20). Their cards were shared out: the sending checks (verification, pre-flight, bounces, domain records, warm-up, spam placement, sender rotation) plus channel comparison and send-time → Message sending; list health, list quality, inactive retirement and cost per lead → Customer sourcing; top-performing copy and the spam-filter copy check → Creative; funnel to deal → Page building; the Monday brief → Work productivity; underperformance and metric dips → Business growth; month in review → Corporate. `categoryOf` sends deliverability words to Message sending and report/metrics words to Business growth. Skills keep their "Protect deliverability" and "Study performance" groups; only their `surface` moved.
  - **Media** (`media.ts`, Clapperboard): video, podcast and press work. Scripts, show notes, YouTube description packs, press pitches, media kits and captions are `ready`; podcast guest pitches and press-mention watching need finding things on the web (not `ready`); thumbnails (image tool), clips (video tool) and YouTube upload (the `youtube` platform → the social `youtube` connector) are `blocked`.
  - **There is no Pipeline handling (CRM) category** (removed 2026-10-15). Its cards were shared out: lists and lead scoring → Customer sourcing, warm replies and no-shows → Message sending, the calendar, booking and follow-up tasks → Work productivity, deal upkeep → Business growth. `categoryOf` sends deal/pipeline words to Business growth and appointment/calendar words to Work productivity.
  - **Social media** drafts today; publishing goes through Creativeklux (handoff 2026-12-07). No chat tool reaches Creativeklux yet, so every publishing workflow is `blocked` with `platforms: []` — no network logo, since there's no card to connect. The `telegram` platform is a channel the user posts to (`telegram_channel`), not the agent's Telegram chat channel.
  - **Every category carries at least eight workflows**, so no filter ever looks half-empty. Adding a category means writing eight, not three.
  - **Every workflow has three `outcomes`** (required on `Idea`, 2026-12-23): short results ("A fresh list every Monday"), drawn as ✓ lines on the cover by `CoverOutcomes`, the same list a role card shows. A new workflow needs its three too.
  - The ones with no Macrid area behind them: Creative and Research (writing and finding out), Media (video, podcasts, press), Work productivity (the day's own admin), Business growth (keeping customers), Money handling (money through the inbox), Corporate (updates, meetings, process) and Education (learning). `blocked` carries anything the agent can't finish (Jira, GitHub, a bank, an image tool), so it reads "Not available" instead of being hidden.
  - `Reminders` is home and health routines only — study moved to `education.ts`. `categoryOf` never infers Reminders; every other category has signals, and an agent that matches none is "Work productivity".
  - `Skill.surface` is an `IdeaCategory`, so renaming or removing one means updating `src/data/skills/catalog.ts` and `general.ts` too.
- **Shared agent UI:** `TaskComposer` (also meant for the chat composer), `AgentAvatar`, `AgentCard`, `AgentActionsMenu` + `AgentDialogs` (mount the dialogs once per page), `WorkReceipt`, `IdeaCard`/`IdeaBrowser`.
  - `IdeaCard` has two looks. `variant="cover"` (the default) is the artwork tile — `IdeaCover`, `COVERS[category].glow`, `leadOf`, laid out like `RoleCard` (headline, one line of what it does, the three outcomes) — and is what Workflows shows. `variant="card"` takes `AgentCard`'s shape instead, for a grid that has to sit beside agents.
  - **Both looks show the connectors as logos** (`PlatformLogos`): `connectorsFor(platforms, setup)` picks the connector standing for each platform — the connected one, else the usual one, so email reads Gmail until Outlook or SMTP is on.
    - **Each logo is a button with a `ui/Popover`**: name, `SETUP_LABEL` status (Connected, Not connected, Coming soon…), the account, and `ConnectorActions` — so a card connects or disconnects in place. The popover opens on hover for pointers (its padding bridges the gap so the pointer can reach the buttons) and pins open on a click, tap or Enter.
    - **So the card is an `<article>`, not a `<button>`**: the title is a stretched button (`after:absolute after:inset-0`, like `AgentCard`'s name link) and the logo row sits above it at `z-10`. Never put the logos back inside a button.
    - Cards need a `WorkspaceConnectorFlows` above them (`IdeaBrowser` and `WorkflowsView` mount one); without it the popovers show status and no buttons.
  - **`ConnectorLogo`** draws any connector: the vendor's multicolour mark from `public/logos/<connector.logo>.svg` on a light tile (the same in both themes, like `ProviderLogo`), or its Lucide `Icon` when it has no brand (SMTP, a bank). The marks come from Iconify's `logos`, `thesvg-color` and `mdi` sets. Klaviyo, ActiveCampaign, MailerLite, GetResponse and Systeme.io have none there yet, so they keep their glyph.
- **Layout:** `AppShell` (sidebar and mobile drawer) wraps every signed-in route (`/`, `/agents/*`, `/records/*`, `/settings`). `<main>` is the scroll container, so full-height views use `h-full`. `HairlineGrid` lays out card grids separated by 1px lines.
  - **Home is `/`, not `/agents`**, so the app opens on the bare domain. **Since the 2026-12-23 design ("Dexisphere Home") it has no idea cards** (Workbench › Workflows lists them all): `HomeHero` (from `lg`, a `floating` `NotificationBell` and, right of it, the `floating` `TokenBalance` top right — the pair `TopBar` repeats on every other page; the "New" pill pointing to Workbench's roles; "What should your agent run overnight?" — no greeting line; the composer with **"Give it to"** — `AssigneeSelect`, a new agent by default or an existing one, `useHandOff` opens its chat with `?send=1` — and suggestion chips that **fill** the composer so the user can still pick who gets it), then the page's full width in the shared `max-w-400` container: **Your team today** (`TeamToday`: real numbers only — agents with a routine on out of all, from `ongoing.count`, plus Briefing's `pulse` counts with the API's labels; no route reports work handled, value or hours saved, so nothing claims them), **Waiting for you** (`WaitingForYou` + `useReviewQueue`: Briefing's items whose own primary button runs in place, one card at a time, Approve / Edit / Reject and the A, E, R keys — never while typing or inside a dialog or menu; the rest are linked as "N more on Briefing") and **Live activity** (`LiveActivity` + `useLiveActivity`: the newest 8 notifications, re-read every 30s unless paused, feeding the bell's unread too). One `useHomeBriefing` read feeds the counts and the stack. `DEFAULT_AFTER_LOGIN` is `/`, and `/agents` is a server redirect that forwards its query (`/agents?task=…` still lands on home).
  - **The sections are one list, `MAIN_NAV` in `src/data/nav.ts`** (plus `SETTINGS_NAV`), with `isActivePath` in `src/lib/ui/nav.ts`; the sidebar and the phone tab bar both read it, so add a section there.
  - **Below `lg`, `BottomTabs` sits under `<main>`**: Home, Agent hub, Workbench, Records and Settings. It's in the flex flow, not fixed, so nothing scrolls beneath it. It hides inside an open agent (`isAgentWorkspace`), where the chat composer owns the bottom edge; the drawer (Favorites, Recents, account) stays for everything else.
  - **The desktop sidebar folds.** `PanelLeftClose` beside the logo collapses it to `SidebarRail` (64px: `PanelLeftOpen`, each `MAIN_NAV` icon, Settings at the foot); `useSidebarCollapsed` keeps the choice in the `sections.ts` store (key `sidebar:collapsed`), so it's open on the server and remembered per browser. The phone drawer is unaffected.
  - Sidebar nav: Home (`/`), Agent hub (`/agents/all`), Workbench, Records — then **Favorites** and **Recents**, in that order. `SidebarFooter` holds the account menu, the `ThemeToggle` box and Settings — no help or inbox links.
    - Both lists are one component, `SidebarAgentList` (title, up to `SIDEBAR_LIST_LIMIT` agents, skeletons, an empty line and "View all" once there are more). `FavoriteAgents` filters the store by `agent.favorite`.
    - **`FavoriteButton` is how an agent gets starred**: on `AgentCard`, left of the actions menu, in both layouts. Starred keeps the filled star on show; unstarred only offers it on hover or focus, like the menu. It toasts failures only — the star itself is the confirmation — while the menu item, which closes on click, toasts either way.
    - **Favorites is a disclosure:** pass `storageKey` and the title becomes a chevron button that opens the list. Open sections live in `src/lib/ui/sections.ts` — an external store read with `useSyncExternalStore`, because this project's lint forbids `setState` in an effect and the server has to render it closed. **Recents is one too but starts open** (`defaultOpen`): its key (`sidebar.recents.closed`) is stored once it's closed, so a first visit and the server show the list.
  - **Settings is a page:** `/settings?section=workspace|members|plan|keys|personal|appearance`, built by `AccountSettings` + `SettingsRail` (link-based, one `Link` per section). It uses the same container as the agent's settings (`max-w-400`, a `232px` sticky rail beside the panel, a scrolling row of sections on phones), so the two read as one product.
    - **It also borrows the agent settings' look:** `Rows` is one bordered `bg-surface` card of hairline-divided rows, the same shape `SettingsSection` draws, so nothing floats on the page gradient. Action buttons put their icon **after** the label (`Button`'s `iconRight`, and `AppLink`'s mark last), so every row ends on the same edge.
    - **Personal settings writes** (`PersonalPanel`, `src/services/profile.ts`): avatar, name, username, phone, city, country, each row saved with `settings/EditableRow` and followed by `refreshUser()`. Email stays read-only (the account is keyed to it) and `PasswordModal` covers `password-update`. The workspace name still isn't editable — it's the account's name, and no route sets one.
    - **Members** (`MembersPanel` + `MembersTable`, `src/services/team.ts`) is Macrid's CRM → Team on the settings page: `GET /teams` rows under a row for the signed-in owner, add by email, remove per row (`ConfirmModal`). `POST /teams` also wants a name and a username, so `nameFromEmail` derives both from the address. **No invite email is sent and `role` isn't stored**, so the panel says both rather than implying an invite went out.
    - **Plan and billing** (`components/billing`, `src/services/billing.ts`): `CurrentPlan` (the account's own allowances from `GET /package`, as `StatGrid` tiles) over the four tiers as `PlanCard`s, `PlanComparison` (every allowance, closed by default) and `TokenNotes`.
      - **Every plan is a one-time lifetime licence.** No monthly/yearly toggle, nothing renews. Buying happens at checkout on dexisphere.com (`plan.checkout`, Lemon Squeezy); the code comes back here and `POST /upgrade-account` applies it (`RedeemModal`), then `/package` is re-read — the server owns the new allowances.
      - **The tiers are static** (`src/data/plans.ts`, in step with the landing site's copy): `/package` returns only the plan you're ON and `/packages` 404s (probed 2026-09-18), so nothing lists them. `matchPlan` matches by name and is **allowed to fail** — an account on "Dev package" still sees its real allowances, with no card marked "Your plan". A failed `/package` read costs the marking and nothing else.
      - **Allowances, never a spend.** No route reports consumption. The one real figure is `tokens_remaining` from the last reply, so the `Meter` draws only while the balance fits inside the plan's token allowance.
      - `normalizePackage` adapts two columns the payload spells its own way: `remove_branding` arrives `"Yes"/"No"`, and `reseller` isn't returned at all (`num_resells`, a count, stands in). A column we can't read stays `undefined` (a dash), never 0.
      - `PLAN_HREF` (`/settings?section=plan`) is where `TokenBalance`, `UpgradeCard` and the out-of-tokens chat error all point. Nothing links out to the Dexisphere app for plans any more.
    - **Developers** (`?section=developers`, `components/developer`; backend handoff 2026-12-14): one `GET /api-keys` feeds the **API keys** card (`source: settings` rows, create with a one-time `SecretReveal`, edit, revoke; Create disabled at `limit`) and **Connected AI apps** (`source: mcp` rows, the MCP URL, disconnect). **Webhooks** load on their own (`services/webhooks.ts`, `lib/developer/webhooks.ts`, `types/webhook.ts`): add/edit with an All events switch or a grouped picker built from the server's `events` (individual names are sent, never `.*` shortcuts), the signing secret revealed once after add and rotate, Send test, Turn off/on, Delete; a row opens its **delivery log** (`DeliveryLogModal`, `services/webhookDeliveries.ts`: status/event filters, 20 a page from the server, detail with payload and response, Resend). **Test and resend answer HTTP 200 with `status: false` when the owner's endpoint fails**, so they skip `assertEnvelope` and read `normalizeDeliveryResult`; `DeliveryOutcome` shows either. Full keys and secrets live only in component state — never stored or logged.
    - **Sections are URL state, not component state**, so a section can be linked to and the back button works. `SidebarFooter` (account menu and the gear) links to `/settings`; nothing opens settings in a dialog.
- **Agent workspace:**
  - `/agents/[id]/layout.tsx` renders `AgentWorkspace`: it loads the agent and shows the header (tabs Chat and Workflows, New conversation, Instructions, actions menu).
  - Views read the open agent with `useWorkspace()` and open the editor with `openInstructions()`.
  - **The header's name is renamed in place** (`AgentNameField`): click, type, Enter or click away saves through `updateAgent` (shown at once, rolled back on failure, which alone is toasted); Escape cancels.
  - Add new tabs (Plugins, Settings) to `WorkspaceHeader`.
  - **Every workspace tab uses the same container**, `mx-auto grid w-full max-w-400 px-4 pb-16 pt-8 sm:px-6 xl:px-10`, so switching tabs doesn't move the page. Chat is the exception: it runs full height, and it (like the home hero) keeps a `max-w-3xl` reading column inside.
- **Chat:**
  - `useChat(agentId)` handles history, sending, retry, and instruction rewrites (merged locally). There is one thread per agent.
  - `ChatView` reads the URL options: `?task=` draft, `?img=` staged images, `?send=1` sends automatically once history has loaded. There is no `?c=`.
  - **The greeting always shows.** `ChatGreeting` is written as the agent's first message, in one of ten wordings from `src/data/greetings.ts` (`greetingFor(agent.id)`: the same agent always gets the same one, so it never flips on reload or between server and client; `[records]`, `[instructions]`, `[plugins]` in the copy become links). Shape: a two-line heading ("Hi Evan 👋 / welcome to your new agent"), how it works with links to Records, instructions and Plugins, the brief, then `GreetingSuggestions`: two ready ideas from its category plus "Connect the tools…" and "Tell me what you can do"). It is `ChatThread`'s header, not an empty state, so it stays above the messages and scrolls away as they grow. It is built on the client; nothing stores a greeting turn.
  - **A suggestion sends itself.** Picking one in the chat calls `chat.send` rather than filling the composer, and the chips are disabled while a turn runs. On home a pick **fills** the composer instead (2026-12-23 design), because "Give it to" still has to be chosen; the typed task (images too) then goes to the new or picked agent with `?send=1`. `/?task=…` still drafts, for a skill's `/slug`.
  - **New conversation = copy the agent.** The backend has no endpoint for separate conversations, so `useNewConversation` → `startConversation` creates a copy named `<name> clone <n>` (`src/lib/agents/copyName.ts`: the next free number, counted from the original name, so a clone of "X clone 1" becomes "X clone 2") with the same instructions, model, `is_active` and `sending_enabled`, then opens `/agents/{copyId}`. Earlier conversations stay on the earlier agents (in Recents and the Agent hub).
    - Channels (WhatsApp, Telegram, extension), history and stats stay on the original agent; they are not copied.
    - `src/lib/agents/fresh.ts` tracks copies that haven't been used yet. Clicking New conversation on one opens it again instead of copying again. Leaving it (`AgentWorkspace` unmount → `leaveAgent`) deletes it quietly.
    - A copy counts as used after it sends a message, is edited (`updateAgent`, `setSending`) or starts a channel pairing. Only this tab's memory tracks this, so a reload keeps the copy as a normal agent.
  - **Work receipts** (`src/lib/records/receipts.ts`): `/actions` is always empty, so `useChat` reads Records before and after each turn (`snapshot.ts`) and compares them (`diff.ts`). The changes show as a `TurnReceipt` (built on `WorkReceipt`) under the reply, failed turns included, and each line links to its Records page.
    - A snapshot covers lists (lead counts come from `contacts_count`, not from reading every lead), deals, tasks, appointments, and email, SMS and WhatsApp campaigns. A read that fails is skipped, so it never shows up as "deleted".
    - A snapshot under 60s old is reused as the next turn's "before". If the "before" reads take longer than 4s, the turn gets no receipt rather than holding the message back.
    - Changes made elsewhere during the turn show up too, and the receipt says so. Receipts exist only for turns sent in this session; they are gone after a reload.
  - **"AI chat failed —"** means every provider failed (backend guide 2026-10-29): `failureMessage` shows "The assistant is unavailable right now…" and keeps the raw provider errors in the console. A reply starting `{"tool_calls"` or `{"reply"` is a server bug to report, never something to parse.
  - **Tokens:** `sendChatMessage` returns `usage` (`tokens_charged`, `tokens_remaining`, `using_own_key`). `TurnUsage` shows the cost beside the reply's time. `src/lib/tokens/balance.ts` keeps the last reply's balance; **`useTokenBalance` falls back to `num_tokens` on the `GET /user` row** (the same running balance — 96,321 on both, seen 2026-12-24; `/package`'s `num_tokens` is the plan's allowance, not this), so `TokenBalance` shows from the first load, beside the bell on every page and in the workspace header. A failed turn that ran out of tokens (`isTokenExhausted`) gets an "Upgrade plan" link to `PLAN_HREF`.
  - **Follow-up suggestions** (`followUpsFor` in `src/lib/chat/followUps.ts`, topics in `src/data/followUps.ts`): under the **latest** reply only, a `SuggestionList` (the greeting's box too) of up to 3 next steps picked by what the turn mentions — each one something the agent's tools can do. A pick sends. No box when the turn matches no topic, while a turn runs, when the reply ends on a question or asks for approval (the user's answer comes next), and nothing the user already sent is offered again. The backend returns no suggestions (checked 2026-10-20), so this is all client-side.
  - **Connectors that could help** (`ConnectorHints`, `src/lib/chat/connectorHints.ts`): under a reply, the platforms its turn (the user's message + the reply, matched by `platformsMentioned`) names that `missingIn` the setup, as rows with `ConnectorLogo` and `ConnectorActions`, so the user connects in place. Each connector is offered once, under the latest turn naming it; nothing shows until the setup is read; connecting one drops it (setup is re-read). `ChatView` wraps the thread in `WorkspaceConnectorFlows`. Widen `MENTIONS` to teach it a new service. Since v2 it also offers the Netsprin apps — `creativeklux` for posts and ads, `woxelo` for building websites, landing pages and funnels, `ebunode` for building apps, software and games — matched on making or posting, not a passing mention ("their website" in a customer list stays quiet).
  - `linkRecordMentions` (`src/lib/records/mentions.ts`) turns "list ID 168" in replies into a link to `/records/lists/168`. `ui/Markdown` opens in-app (`/…`) links in the same tab.
  - `ComposerWithAttachments` = `TaskComposer` + gallery image uploads (`useAttachments`, max 4 images, 5 MB each).
  - Agent replies render with `ui/Markdown`.
  - **Above the composer:**
    - `SetupNotice` warns while the draft names a platform with nothing connected (`platformsMentioned` + `missingIn`), or asks to send while the agent's sending is off. It never blocks the send.
    - `ApprovalBar` offers Send / Don't send / Ask for changes when "Ask before sending" is on and the last reply asks for a go-ahead (`asksForApproval`).
- **Workspace setup** (`src/lib/setup/`): `setupFrom(connections)` gives each platform one of `ready | shared | missing | unknown`.
  - email (sending): SMTP, Gmail or Outlook connected. inbox (reading): an IMAP mailbox or Outlook — **Gmail doesn't count**, it connects for sending only. Tag an idea `inbox` when it reads mail, `email` when it sends, both when it does both. sms: `shared` without Twilio (Macrid's system sender, `smssender_id: 1`).
  - google_maps: `shared` without the user's own Places key. google_business: needs GBP.
  - whatsapp is `unknown` unless `/connectors` reports it connected: no endpoint reliably does, and `unknown` never blocks. facebook is an ordinary OAuth connector now (see Plugins), so it is `missing` until connected.
  - A platform whose connector is `auth: "planned"` is `planned`, which never blocks either; the ideas that need one are `blocked`. **Nothing is `planned` today** — the work tools (telegram_channel, slack, jira, github, shopify) were the last, and they went live 2026-09-30. `planned.ts` is empty; the state stays for the next connector a workflow needs before the backend has it.
  - **A `blocked` idea doesn't have to name a platform.** Some need a thing nobody connects: a bank, an image tool. There's no `PLATFORMS` entry and no card for those, so the idea carries `blocked` with `platforms: []` — "Not available", no logo, nothing to click.
  - Each entry also names its `connector` (the one cards show), and `setupFrom` builds every platform through one `platformSetup`, so a new platform only needs a `PLATFORMS` entry and, if the generic wording won't do, a line in `NOTES`/`IDLE`.
  - `useWorkspaceSetup()` reads it through a shared store (5 min cache). `ConnectorsPanel` primes the store with every fresh read.
  - `readinessOf(idea, setup)`: `blocked` → "Not available"; `ready` missing → "Partly" (the tools can't do every step); a needed platform missing → "Connect X"; otherwise "Ready".
- **Ask before sending** (`src/lib/agents/approval.ts`): there is no approval queue, so `ApprovalSetting` writes an `[Approval rule]…[/Approval rule]` block into the instructions.
  - The block says: show the draft, the recipients and the checks, then wait for "send".
  - The switch reads its state back from the text, because a chat turn can rewrite the instructions.
- **What an agent runs on its own** (handoff v2, rework phase 4; `AgentSchedules` at the top of the agent's Workflows tab, `components/schedules`, `services/schedules.ts`, `lib/schedules/normalize.ts`, `useScheduleActions`): role routines, scheduled prompts and the flows it built in chat, from `GET /agents/{id}/automations` (rows now carry `kind` automation|flow, `when`, `status` active|paused|draft|error, with ISO dates). `ScheduleItem`: icon, name, `when`, next run (while on), "Reports to you on WhatsApp" for `deliver_to: owner`, `last_error` in red, the status pill (`automationStatus`: On, Paused, Draft, Stopped), Run now, an on/off `Switch` and delete; then the **"Steps and history" fold**, read only when opened: an automation's prompt as "What it does" and its `when`; a flow's plan (`GET /automations/{id}` → `summary`, `steps` as plain numbered lists — no flow chart), Test (free, sends nothing), and its runs (`/automations/{id}/runs`, tests left out) — a run opens `GET /automation-runs/{id}` with its steps and Replay. **No edit form:** "Tell {name} what to change" opens the chat, and creating happens there too. **Every action goes through `/schedules/{kind}/{id}`**, shared with Records › Schedules: `pause`/`resume` (the switch moves at once, rolls back on failure, and its status holds until the re-read agrees), `run` (an automation is slow, 20–60 s, never retried, and its `reply` opens in `RunReplyModal`; an event flow answers 422 with when it runs, shown as a plain toast) and `DELETE` behind a confirm. Probed 2026-12-10: pause → `{message: "Paused."}`, resume → `{message: "Running again. Next: …"}`, and the row's `actions` flip between `["pause","run","delete"]` and `["resume","run","delete"]`.
- **Settings** (`/agents/[id]/settings?section=general|channels|usage&channel=…`):
  - **General:** the sending switch with its 24h counts, "Ask before sending", model (`PUT model`), agent ID, clone and delete.
  - **Channels:** `useChannelConnection` (status check, pairing code, backoff polling, disconnect) + `PairingCard`. Mount the card with `key={code}` so each code gets a fresh countdown.
  - **Usage:** stats and the `/actions` log.
  - Build sections from `SettingsSection` + `SettingRow`.
- **Workbench** is the catalogue section: three sibling routes under `/agents/workbench`, switched by `WorkbenchTabs` (`components/workbench`) and nothing else.
  - **Workflows** (`/agents/workbench`, the default tab): every standing task, built from `IdeaBrowser` with `heading={null}` and `action="Use"`. No agent is open here, so picking one makes a new agent: `create(description, [], { send: true })` makes the agent and opens its chat with the task sent. (`SkillsCatalog` still drafts `/slug` on home, since a slug alone isn't a task.) **Role cards come first** (handoff v2): `WorkflowsCatalog` reads `GET /workbench/roles` and passes them to `IdeaBrowser` (`roles`, `onSetUp`, `onConnected`), which filters them by the same categories (Custom shows under All only) and counts them in "N of M ready today". Home passes no roles. **Filters are a category `DropdownSelect` and a search box** (`lib/ideas/search.ts`, matching title, description, category and outcomes), not chips.
  - **Skills** (`/agents/workbench/skills`) and **Models** (`/agents/workbench/models`) are the other two tabs.
  - **The Agent hub (`/agents/all`) has no tabs.** It lists agents and nothing else. **Role agents** (handoff v2): `GET /agents` rows carry `role`/`role_label` and `ongoing {count, summary}`; `AgentCard` shows the role label as a small tag beside the name and a green "Runs Weekdays 8:00" line (" · 1 more" when `count` > 1, `runsWords`), and the hub's category filter — a `DropdownSelect` beside the sort, not a chip row — places a role agent by its role's category (`GET /workbench/roles`). Single-row writes may omit those fields, so `upsert` in `actions.ts` keeps the listed ones (`withListFields`).
- **Models** (`/agents/workbench/models`): the catalogue in `src/data/models.ts` (provider, tag, kind, spec) as cards, filtered by provider, type and search; "Integrate" saves the user's own key. Built by `components/models/ModelsCatalog` + `ModelFilters`.
  - **Agents run on text models only.** `PUT /agents/{id} {model}` is the thinking model and no tool generates media, so Settings offers `TEXT_MODEL_GROUPS`, never the whole catalogue. `ModelOption.kind` is `text | image | video` and `spec` is the context window for text, the output ceiling ("4K", "1080p · 10s") for media.
  - **Image and video models** (OpenAI, Gemini, Black Forest Labs, Runway, Luma) are listed so a workspace can hold the key for them. `integrateCopy` says so in the dialog rather than promising the agent will use it.
  - **Only anthropic, openai and gemini have `platform_apis` columns** (`PLATFORM_COLUMNS` in `src/services/aiKeys.ts` is partial); a media provider's key lives in `/integrations` alone, bound by record id. Provider marks in `src/data/aiProviders.ts` are our own glyphs, not the vendors' logos.
- **Skills** (`/agents/workbench/skills`): the whole catalogue as rows, searchable and filtered by `SKILL_CATEGORIES` (a `DropdownSelect`).
  - Data is static: `src/data/skills` (`ALL_SKILLS` = featured first, `skillName`, `docFor`, `isFeatured`), with each skill's SKILL.md body in `src/data/skills/docs/<surface>.ts` (`useCases`, `steps`, `output`); the overview is the skill's own `description`.
  - **Two catalogue files.** `catalog.ts` (`SKILLS`) is the sales work — the first six `SKILL_CATEGORIES`. `general.ts` (`GENERAL_SKILLS`) is the wider day: Get work done, Write and research, Grow the business, Handle money, Keep on schedule, whose surfaces are the broader `IdeaCategory` values. Every skill has a doc; the pair is checked by slug.
  - `skillMarkdown` (`src/lib/skills/markdown.ts`) renders that into a SKILL.md, so the preview and the download can't drift apart.
  - Shared pieces: `SkillRow` (icon from `COVERS[surface]`, hover actions, "..." → View details / Download) and `SkillPreview` (the SKILL.md in `ui/Markdown`), wired by `useSkillActions` (preview state + download). Both are reused by the agent's Plugins → Skills tab, where "Use" drafts into that agent's chat instead of the home composer.
  - `src/services/aiKeys.ts` (Macrid's `lib/aiKeyStore.js`): reads `GET /integrations` (rows with `service`) and `GET /platform-apis` (`<provider>_api_key`, `<provider>_api_key_model`).
  - Save: `PUT /integrations/{recordId}` when a row exists, else `POST /integrations {service, api_key, status: "1", model}`. **POST never upserts** (it adds duplicate rows), and routes bind by record id, not service name. A PUT that 404s falls back to POST.
  - Remove: `DELETE /integrations/{recordId}`, and blank the provider's `platform_apis` columns through `savePlatformKeys` (read-modify-write) when the key is also there.
  - Provider logos are glyph paths in `src/data/aiProviders.ts`, drawn by `ProviderLogo` on a light tile in both themes.
- **Plugins** (`/agents/[id]/plugins?tab=connectors|skills`):
  - **Layout and copy (backend spec, 2026-09-24):** groups are by maker or purpose — **Netsprin apps & APIs first** (handoff v2), then Google, Microsoft, Mailbox, Messaging, Payments, Sending, Prospect sources, Email platforms, Coming soon (`CONNECTOR_CATEGORIES`). **Every description says what the user gets, not which scope it needs, in under ~60 characters.**
    - **Three badges only** (`ConnectorCard`): Not connected, Connected, **Needs attention**. `ConnectionState.status` has `attention` for a connection that exists but broke — a Google service reporting an `error`, saved mailboxes none of which are active, a payment account with a `problem` or a webhook secret never set. `detail` then holds the problem, shown on the card; the button becomes Reconnect (Fix mailbox, Alerts for payments). `SetupState` carries it too, and `missingIn` counts it as missing.
    - **Messaging** (`data/connectors/messaging.ts`, `auth: "channel"`) is the open agent's WhatsApp and Telegram chat link, not a workspace connection: `ConnectorsPanel` reads it with `useAgentChannels` and merges it into the state, and the button links to `/agents/{id}/settings?section=channels&channel=…`, where the pairing flow lives. No platform points at these, so they never appear on idea cards.
  - **Payments** (`data/connectors/payments.ts`, `store: "payments"`, `src/services/payments.ts`; backend doc PAYMENTS.md): the user's own Stripe, PayPal, Paystack, Flutterwave, Paddle and Lemon Squeezy, read-only. Routes answer 401 without a token (probed 2026-09-24). **`GET /payments/providers` is confirmed** (2026-09-24): `{status, providers: [{provider, label, fields: [{name, label}], help}]}` — `provider` is already our connector key (`lemonsqueezy`), fields carry no type or per-field help (secret-looking names become password inputs; `help` is the dialog's description). A rejected key is a **422 `{status: false, message: "Stripe 401: Invalid API Key provided: sk_test_***0000"}`** with no `errors`; `PaymentConnectModal` shows the backend's message word for word in the form and toasts it too (the native `<dialog>` sits in the top layer and can cover a toast). `GET /payments/connections` is confirmed too: `{status, connections: [{id, provider, name, live, currency, is_active, last_synced, last_error}]}` — `name` is the provider's own, so the card shows `currency`; `last_error` or `is_active: false` means Needs attention. It says nothing about the webhook secret, so `fetchPaymentConnectionsWithWebhooks` reads each one's **`GET …/{id}/webhook`** as well — confirmed: `{status, webhook: {url, secret_set, verified, last_event, steps: [..]}}` (nested under `webhook`). `secret_set: false` (not Paystack) → Needs attention; `verified` / `last_event` show in the Alerts dialog. Normalisers live in `lib/payments/normalize.ts`, types in `types/payment.ts`. `POST …/notifications` answers `{status, message: "Alerts updated.", alerts: {events, channels, to, min_amount, verified}}` (seen 2026-09-24). **Neither the connections list nor the webhook route returns the saved alerts**, so the dialog reopens on the defaults and saving again would blank a stored number; `toNotify` reads an `alerts` block (or flat `notify_*`) wherever one appears, so it fills itself once the backend adds it.
    - `GET /payments/providers` builds the key form (`PaymentConnectModal`, sharing `CredentialFields` with `ApiKeyModal`); the connector's own `fields` are the fallback. `POST /payments/connections {provider, credentials, live}` — the backend tests the key first and never returns it. `live` is a switch for Paddle and PayPal only (`HAS_SANDBOX`). Provider keys are matched through `paymentKey` ("lemon_squeezy" = "lemonsqueezy").
    - A connected card offers **Alerts / Test / Disconnect** (`PaymentActions`). Alerts (`PaymentAlertsModal`) shows the connection's webhook URL and steps (`GET …/{id}/webhook`, `WebhookLink`), the signing secret (not Paystack, which signs with its key — `SIGNS_WITH_KEY`), events (`PAYMENT_EVENTS`), a WhatsApp number and a minimum amount → `POST …/{id}/notifications`. Secrets are never read back, so a blank field keeps the saved one. WhatsApp alerts need Twilio's `payment_alert` template, until then only within 24h of the user messaging the number — the dialog says so.
    - The `payments` platform (any of the six; Stripe stands for them on cards) makes the Money handling cards real: New payment alert, Revenue this month, Did they pay?, Refunds and disputes. Invoice chasing only gets halfway — nothing stores invoices.
  - **Email platforms** (`data/connectors/emailPlatforms.ts`, `store: "email_platforms"`, `src/services/emailPlatforms.ts`; backend doc 2026-09-26): Mailchimp, Brevo, Klaviyo, ConvertKit, ActiveCampaign, MailerLite, GetResponse and Systeme.io, **contacts only in both directions** — `pull` imports their subscribers as leads, `push` sends leads out. **No campaign creation and no sending through them**, so no card description may imply it. All key-based, no OAuth, and live (probed 2026-09-26).
    - **Connecting is two steps.** `POST /email-platforms {platform, credentials}` tests the key, saves it encrypted (never returned) and **answers with the platform's lists**, so the target is chosen from real lists instead of typed in — hence no `list_id`/`form_id`/`group_id` field in any key form. `POST /email-platforms/{id}/list {list_id}` stores the choice; `GET /email-platforms/{id}/lists` re-reads them. `GET /email-platforms/providers` carries the fields, help text and each platform's own word for a list.
    - **`GET /email-platforms` answers `{status, connections: [...]}`** — `connections`, **not** `platforms` (confirmed with a real Mailchimp key, 2026-09-26). Row: `{id, platform: "mailchimp", name: "Mailchimp", list_word: "audience", list: null, list_id: null, pushed: 0, pulled: 0, is_active: true, last_synced: "2 seconds ago", last_error: null}`. `name` is the platform's own name, so the chosen list's name is `list`; `last_synced` is prose ("2 seconds ago"), not a timestamp.
    - **Say what their screen says** (`LIST_WORDS`): Mailchimp *audience*, ConvertKit *form*, MailerLite *group*, GetResponse *campaign*, Systeme.io *tag*, the rest *list*. The API sends it too; ours is the fallback. **Systeme.io has no lists** (`LISTLESS`) — it groups by tag, so push needs no target and it's exempt from the check below.
    - **A saved key with no list chosen is Needs attention** (`applyEmailPlatforms`): connected, but nothing can sync until a target is picked — the same call as a payment account with no webhook secret. `EmailPlatformActions` then offers **Choose/Change `<word>`** (never Reconnect — the key is fine) and Disconnect, opening `EmailPlatformListModal`. The modal reads `/email-platforms` for the connection id itself rather than trusting the card's `recordId`, which is stale right after a connect. **A fresh connect goes straight into it**, so the flow never ends on a card that says something's wrong.
    - **Syncing is the agent's job, not a button.** `sync_email_platform` runs pull and push from chat ("import my Mailchimp audience"), so the UI's part is connecting and pointing it at a list. `syncEmailPlatform` exists in the service for when that changes.
    - **The unsubscribe rule is the backend's and isn't configurable:** pull drops unsubscribed contacts, push sends only leads with `status = 1`. Never offer to include them. `platformKey` maps the backend's spelling to our key ("systeme_io" → `systeme`), the way `paymentKey` does.
  - **There is no Social section (removed 2026-12-08).** The backend dropped its own social and ad-account connectors (Meta, LinkedIn, X, TikTok, YouTube) in the 2026-12-07 handoff, and `/social/*` answers 404. `data/connectors/social.ts`, `services/social.ts`, the `social` store and group, and the `linkedin`, `x`, `instagram`, `tiktok` and `youtube` platforms are gone. **Posting goes through Creativeklux**, which the Connections work (one-click connect, `/automation-connections/presets`) brings in; until a chat tool reaches it, the publishing ideas stay `blocked` ("posting through Creativeklux") with no logo. "Continue with Google / Facebook" on the login page is sign-in and stays.
  - **Work tools** (`data/connectors/workTools.ts`, `store: "work_tools"`, `src/services/workTools.ts`; backend doc 2026-09-30): Slack, Telegram channels, Jira, GitHub and Shopify. The premise is that the user already has these and doesn't want a second place to manage them — they want to stop opening them to find out whether anything happened. So they are **read-mostly**: the agent polls, notices what changed and says so in WhatsApp, Telegram or Slack. Three agent tools (`list_work_tools`, `post_to_channel`, `check_work_tool`), taking it to 67.
    - **Two modes, and mixing them is nonsense**, so every entry point checks first: `speak` (Slack, Telegram channel) is somewhere it posts, `watch` (Jira, GitHub, Shopify) is something it reads. `WORK_TOOL_MODES`/`modeOf` hold it — it's off `Connector`, which no other family needs it on. Nothing writes to Jira, GitHub or Shopify, and no card may imply it does.
    - **Live (probed 2026-09-30).** All seven routes answered **404** that morning and **401** the same afternoon — they were deployed between the two probes, so the cards went from the Others shelf to `auth: "api_key"` and the five ideas that needed them dropped `blocked` (`work.ts` ×2, `analytics.ts`, `growth.ts`, `social.ts`). They are **their own group on Plugins, "Work tools"**: five connectors with one backend doc are a family, and "Others" said nothing about what they do. Remember a 401 proves a route is *registered*, never that it works — auth middleware runs before the controller resolves, which is how social looked fine and then 500'd.
    - **`GET /work-tools/providers` is confirmed** (2026-09-30): `{status, providers: [{provider, label, mode: "speak"|"watch", blurb, fields: [{name, label}], help, events: ["assigned", …] | null}]}`. The key is `provider`; `mode` comes from the backend, so it never has to be inferred. **`events` are bare strings with no labels**, so `toEvents` keeps our catalogue's wording for a value it knows ("Assigned to me", not "Assigned") and auto-titles anything new — the backend picks *which* events exist, we word them. A `speak` provider sends `events: null`. `blurb` is the backend's own card copy; the catalogue keeps its own, which cards can draw before any fetch. **Fields carry no type**, like payments, so `toFields` decides the secrets — its regex includes `webhook`, since Slack's URL carries the token in the path.
    - **`GET /work-tools` answers `{status, connections: [...]}`** — the envelope key is confirmed, the row shape is **not**: no connection has been made yet, so `toConnection` is still read tolerantly and modelled on `/payments/connections`. Check it against the first real row.
    - **Writes, probed 2026-09-30.** `POST /work-tools` validates `provider` (an enum — a bad one is "The selected provider is invalid.") and `credentials`, both required, as Laravel `errors`. **Then it tests the credential and stops there if it fails**: `422 {status: false, message: "GitHub rejected that token. It may be expired, or missing repository read access."}`, no `errors` key — the payments shape, so `PaymentConnectModal`'s handling carries over. **`notify_channel` is not in the validation rules**, so the "a watcher with no notify channel is rejected" check sits behind the credential test and its real field name is still unconfirmed; the first connect with a working credential settles it.
    - **Two traps in the write routes.** `POST …/{id}/post` takes **`text`**, not `message` — `message` is what comes *back* on every route. And **`DELETE …/{id}` answers HTTP 200** with `{status: false, message: "Connection not found."}` while `PUT` and `…/check` answer 404 for the same thing, so only the envelope check catches it.
    - **The notify channel is the one part still unconfirmed, so nothing blocks on it.** The doc says a watcher with no notify channel is rejected at save time, but `POST /work-tools` validates only `provider` and `credentials` and tests the credential first, so that refusal has never been seen — and the field name (`notify_channel`) and its values (`whatsapp`, `telegram`, `slack`, `telegram_channel`) are read off the doc's prose, not a payload. `WorkToolWatchFields` therefore offers the channels that already work and, when there are none, **says so in a muted line rather than disabling Save**: blocking on a rule we can't verify breaks a flow that may be fine, while letting it through costs one clear message from the backend — which is the authority on its own rule and settles the field name too. For the same reason `applyWorkTools` never derives Needs attention from a missing notify channel; a wrong guess would mark every healthy watcher broken.
    - **The suppression rules are the feature** and shape the copy: a cursor per watcher, the first poll reports nothing, an empty poll is silent, one message per poll not one per item. The connect dialog says the first check only marks where you are now — a confirmed behaviour, and a user who hears nothing for half an hour otherwise reports it broken. Polling failures are silent to the user by design and surface on the connections screen, which is why `problem` is the only thing that sets a badge.
    - `fetchWorkTools` throws on any failure and names itself in `problems`, like every other group: now the routes are live, a 404 would be a regression worth seeing rather than something to swallow.
  - **`GET /connectors` (seen 2026-09-24)** returns `{status, categories, connectors: [{key, name, category, desc, auth, store, fields, connected, status: "active"|"not_connected", account_email | key_hint, needs_action}]}`. `needs_action` on a connected row → Needs attention. It also lists `anthropic`, `openai`, `gemini` (category `ai`, handled by Models) and a legacy `sendinblue`, which the catalogue skips. It **no longer speaks for the email platforms** — see the grouping rule below.
  - **Connectors:** catalogue in `src/data/connectors`; API in `src/services/connections.ts`; OAuth via `useOAuthPopup`; key forms built from each connector's field list in `ApiKeyModal`.
    - **Every family is read from its own route, and `/connectors` covers the rest.** The backend keeps each family in its own group, so `src/services/connectionSources.ts` declares one `GROUPS` entry per family (email platforms, payments, mailboxes, Google services, SMTP senders, SMS senders, the Places key), each pairing its route with an applier in `lib/connections/ownedState.ts`. `/connectors` — with `/integrations` behind it — is the leftover reader, "others": Outlook, Facebook, WhatsApp Business.
      - **Order is the mechanism:** `readOthers` first, then `readOwnedGroups` over the top. A group that answers wins, because its applier writes *every* one of its connectors including `disconnected` — so an old `/integrations` key row can't leave Mailchimp looking connected when `/email-platforms` has nothing. A group that **fails** leaves whatever `/connectors` said rather than blanking the section, and says why in `problems`.
      - **Adding a family** is one `GROUPS` entry, one applier and a `store` on its connectors — not another override bolted after the read. `store` also picks the write route in `connectApiKey`/`disconnectConnector`.
      - **Disconnect must be wired too, or it falls through to `DELETE /connectors/{key}`** and the backend answers `{status: false, message: "Unknown connector."}` — its keys aren't connectors. `DELETE_BY_ID` in `connections.ts` maps a `store` to its one-row delete (payments, email platforms, social), and every entry checks `connection.owner === connector.store` first, since an id from the leftover reader belongs to a different table.
      - Appliers live in two files by what they own: `ownedState.ts` for our own mail and identity credentials (Google, mailboxes, SMTP and SMS senders, the Places key), `ownedAccounts.ts` for somebody else's accounts (payments, email platforms, work tools). Both share `writer`, which stamps `owner`.
      - A failed group names itself in `problems` (`Could not load your payment accounts — …`), since two groups failing with the same "Server Error" would otherwise be two identical lines. `problems` shows on the Plugins page only, never on idea cards.
    - **Connecting and disconnecting live in one place**, `ConnectorFlowsProvider` (`components/plugins/ConnectorFlows.tsx`): the OAuth popup, `ApiKeyModal` and the disconnect `ConfirmModal`, read through `useConnectorFlows()`. `ConnectorActions` draws the buttons from it, identically on a Plugins card and in an idea card's popover. `ConnectorsPanel` wraps the catalogue with its own read; idea cards use `WorkspaceConnectorFlows`, which reads the setup store (`useWorkspaceConnections`) and calls `refreshSetup()` after every change. `ConnectorActions` offers nothing until the connections are known, because a blind "Add key" would POST a duplicate row.
    - **Disconnecting SMTP or Twilio removes every sender of that kind** (`removeAllMailAccounts` → `DELETE /email-accounts/{id}`, `removeAllSmsSenders` → `DELETE /sms-senders/{id}`, one at a time); the confirm dialog names them first. Plugins still offers "Add another" and "Manage" beside it; the popover shows Disconnect alone.
    - WhatsApp Business has no connect route of ours, so its action is "Connect" / "Manage in Dexisphere", a link to the main app's settings page, in the popover too. **That link 404s today** (`app.dexisphere.com` is this app); WhatsApp needs Meta's embedded signup plus a backend status route. **Facebook is OAuth now** (2026-09-24): `/connectors` lists it with `connect: "/connectors/facebook/redirect"`.
    - **"Others" is the backend's to-do list.** `src/data/connectors/planned.ts` holds connectors a workflow needs that have **no route of any kind yet** (`category` and `auth` both `"planned"`). They look like any other card — badge "Not connected" — and **Connect toasts "<name> is a work in progress."** and nothing more. It doesn't say *why*, because the reason would be our guess at the backend's state: a route we probed under a name we invented answering 404 is not the same as that route not existing. There is no "Coming soon" badge or section anywhere; a shelf isn't a status.
      - **The rule this follows: a card states what we know, never what we assume.** Integration status, review queues and backend defects go to the team that can act on them — a message, this file — not into UI a customer reads. When we become sure, we tell the right department, not the user.
      - **A platform whose routes exist but don't work yet does not belong here.** Build it properly with its real `auth` and routes so its errors surface and get fixed — that's why the six social connectors are `oauth` even though the backend 500s. Reserve `planned` for "nothing to call at all".
      - When a workflow needs a service that isn't in the catalogue, add it there rather than leaving the card without a logo. `workflowsNeeding` still counts what each one holds up.
  - **Senders** (`src/services/senders.ts`) are set up in the clone:
    - SMTP (`store: "mail_accounts"`): `POST /mail-accounts` with `port` as a number and encryption `TLS|SSL|None`.
    - Twilio (`store: "sms_senders"`): `POST /sms-senders {sid, auth_token, sender}`.
    - These can hold several senders, so their cards offer "Add another" and "Manage" beside Disconnect, which removes them all. **Manage is a pop-up here, never a link out** (`SendersModal` via `flows.manageSenders`, kinds in `lib/connections/senderKinds.ts`): each mailbox or number as a row with Remove, and Add opens the key form. **`GET /mail-accounts` returns each row's `password`** (seen 2026-10-29) — a backend leak to report; the client never reads it. `/mail-accounts` and `/sms-senders` override whatever `/connectors` says about them.
  - **`POST /platform-apis` replaces the whole row** (the Places key and every AI key). `savePlatformKeys` reads the row first and sends it all back with only the changed fields.
  - **External connectors** (WhatsApp Business via Meta) link out to the Macrid app at `NEXT_PUBLIC_MACRID_APP_URL` (default `https://app.macrid.com`).
  - **Skills:** the same catalogue as `/agents/skills` (`SkillRow` + `SkillPreview`), scoped to this agent: "Use in chat" drafts `/slug` into its composer.
  - `ConfirmModal` is the shared "are you sure?" dialog, and `ui/Alert` is the error block a form puts **above its fields**: a native `<dialog>` sits in the top layer and can cover a toast, so anything toasted from inside one is shown there as well, never instead. `ApiKeyModal`'s `onConnected` means "saved" and leaves closing to the caller, which is how a connect can lead into the next dialog; `onClose` means dismissed.
- **Records** (`/records/lists|lists/[listId]|customers[?view=forms]|customers/forms[/id]|tasks|appointments|campaigns?tab=email|sequences|newsletters|one-sends|sms|whatsapp|campaigns/sms/[id]|campaigns/sequences/new|[id]|schedules|payments|media`):
  - **"Leads" are "Customers" in every piece of copy (2026-10-28)**, and the category is Customer sourcing. Code names, API routes (`/leads`), backend fields and tool names keep "lead". `/records/leads` redirects to `/records/customers`. Matching (`categoryOf`, follow-ups) accepts both words.
  - **The three newer tabs** mix tables with `AskAgent` (prompt cards that make an agent and send the task, like a home card), `RecordsSection` (a titled block) and `ConnectorShelf` (the Plugins `ConnectorCard`s, inside `WorkspaceConnectorFlows`):
    - **Schedules** (handoff v2): one `RecordsView` table of everything that runs on its own across agents, from `GET /schedules` (`{schedules, page, last_page, total}`, read whole at 100 a page; rows `{kind, id, name, agent_id, agent_name, when, status, next_run_at, last_run_at, run_count, last_error, created_at, actions[]}`, **dates zone-less UTC** → `toUtcIso`; `actions` are bare strings). Columns Name (`last_error` red under it), Agent (→ its Workflows tab), When, Next run, Status, and the row's own buttons from `actions` (pause or turn on, run, delete — `useScheduleActions`). Chips All / On / Paused / Stopped filter the read rows. Caption: "To change what it does, tell the agent in chat."
    - **Social media and Ads were removed (2026-12-08).** The backend dropped `/social/*` and `/ads/overview` (both 404 since the 2026-12-07 handoff), so the tabs, `PostComposerModal`, `services/social.ts`/`ads.ts` and their types went too. Posting lives in Creativeklux now.
    - **Payments:** `PaymentEvents` reads `GET /payments/events` (`{status, events: <paginator>}`; row per the backend guide 2026-10-29: `{id, connection_id, provider, type, amount, currency, customer, reference, description, created_at}` — `type` is the Sale/Refund badge (`kindTone`), its value list and any filters unpublished), above the prompts and the six payment connectors.
    - **Media studio:** `MediaJobs` (+ `useJobActions`: Open, **Hide** via `DELETE /models/jobs/{id}` — a route the backend guide says is still to add — and a 4s poll of `GET /models/jobs/{id}` while any row is `running`) reads `GET /models/jobs?category=&status=&per_page=` (DexiModelController::jobs, read 2026-10-29: `{success, data: <paginator>}`, newest first, hidden rows skipped, ≤100 a page; category ∈ `JOB_CATEGORIES` image|video|music|speech (`GET /models` lists `llm, image, video, music, speech` — no `script`), status ∈ running|done|failed; rows are `DexiMediaJob` with `title`, `prompt`, `model: {id, slug, name, category}` and `files` — stored copies first, provider URLs as fallback; `search` matches title and prompt, but the box filters loaded rows), then make prompts (image, video, music, script, speech) and the gallery: `GET /gallery?type=&page=&per_page=` (probed 2026-10-28: `{success, message, type, files: <Laravel paginator>, images}`, rows `{id, user_id, type, url, name, size_mb, status, s3_key, created_at}`; `?type=` filters on the server, so paging and the filter are server-side), `DELETE /gallery/{id}`. **Nothing marks a file as agent-made**, so the gallery can't show "what was generated" apart from uploads. Generated work is `/models/jobs`, not the gallery. Making goes through an agent, and only `generate_image` is a known tool. Only Dexisphere routes are called — never a Macrid-only path.
  - **Deals, Companies and Analytics were removed (2026-10-14).** `services/deals.ts` stays for work receipts, whose deal lines now carry no `href` (`WorkChange.href` is optional) and render without a link.
  - **Its look is the Workbench's, not Macrid's:** one `max-w-400` container, `RecordsHeader` = segmented `RouteTabs` over a plain title, on the page background. Every view is a table for now, Lists included; a card design for lists is still to be decided.
  - A view of workspace data, so users can see what agents created. `/agents/{id}/actions` stays empty even after tool use, so these endpoints are the only source.
  - **Reading is the point; deleting and renaming lists are the writes.** Lists have a per-row delete (`deleteList`, `DELETE /lists/{id}`) behind a `ConfirmModal`, and an edit (`ListEditModal` → `updateList`, `PUT /lists/{id} {name, description}`, as Macrid's CRM does), each followed by `rows.reload()`. Customers can be corrected too (`useCustomerEdit` → `CustomerEditModal` → `updateLead`, `PUT /leads/{id}`), on a list's page and on Customers: the whole name goes in `first_name` (and `name`) with `last_name` cleared, `list_id` and `score` are sent so they stay put (a PUT without `score` stores "0" over an empty one — tested 2026-10-29, along with the name and `lead_status` saving as sent), and the status list (new, not contacted, contacted, booked, closed) keeps the customer's own value if it isn't one of them. Nothing here creates a record, or edits anything else — that's the agent's job. Give another resource the same action only where the endpoint exists (leads and companies have one; see the CRM notes).
  - Services: `lists`, `leads`, `companies`, `deals`, `tasks`, `appointments`, `campaigns` (email, SMS + logs, WhatsApp) (one file per resource). Normalisers are in `src/lib/records/`, and status labels and tones in `status.ts`.
  - **Export** (beside Refresh on a list's page): `ExportCustomers` writes every customer in the list — not just the page or search — to a CSV in the browser (`lib/records/csv.ts`: quoting, a UTF-8 BOM for Excel, and an apostrophe before anything starting `= + - @` so scraped names can't run as formulas). No backend export route exists; `/ar-export` sends to an email platform, not a file.
  - **Gallery files on `assets.macrid.com` don't load** (every one tried, 2026-10-29, including the newest with an `s3_key`); `files.macrid.com/uploads` ones do. So the new storage's public URL (`filesystems.disks.s3.url`) isn't serving — a backend or hosting fix. `MediaTile` shows "Preview unavailable" instead of broken alt text.
  - **Customers:** every customer, with its list and a status filter; **From forms** (`?view=forms`, `FromFormsView` → `CapturesList`: form, score and status filters on `GET /captures`, the answers on expand) and a **Forms** button to the forms manager (`/records/customers/forms`, `/records/customers/forms/{id}` with the connect screen, script and Send a test). **Campaigns:** one `?tab=` row — Email campaigns, Sequences, Newsletters, One-sends, SMS, WhatsApp (`?channel=` still works); the sequence builder is `/records/campaigns/sequences/new|{id}`. **SMS campaigns:** each row opens its delivery log.
  - **There is no Funnels tab (removed 2026-10-29)** — view, detail page, `services/funnels.ts` and its types all deleted, and work receipts no longer read funnels. Agents can still build funnels with their own tools; nothing here shows them.
  - Rows are sorted newest first (`newestFirst`). Paginated endpoints go through `fetchAllPages` (`src/lib/api/paginate.ts`).
  - Build each view from `RecordsView` (search, refresh, loading/error/empty states) + `ui/DataTable` (columns, `rowHref` makes the whole row a link) + the cell helpers in `records/cells.tsx`.
    - Per-row actions go in a trailing column from `records/rowActions.tsx` (`actionsColumn`). They are buttons, not a dropdown: `DataTable`'s wrapper is `overflow-x-auto`, which clips vertically too, so a menu on the last row would be cut off. The cell is `relative z-10` so it sits above `rowHref`'s full-row link, and `Column.hideHeader` keeps the header for screen readers only.
  - **Media generation, probed 2026-10-29:** every extra route answers from its controller (generate, job, hide, default, post create/edit/publish/delete, account metrics, per-account ads, payment transactions) — **but the model catalogue holds 3 models, all speech**, and only Ariziy Voice Clone (30 tokens, async) runs without a key. No image, video or music model exists, so the studio can't generate those yet. The one test run (`POST /models/generate {category: "speech", model: "ariziy-voice-clone", params: {text}}`) came back **422 with a failed job, `error: "Ariziy 404: {\"detail\":\"Not Found\"}"`** and `cost_tokens: 30` — a backend fault, and whether a failed job is charged needs checking. The job kept the text in `request`, not `prompt`. **`/payments/connections` rows still lack the guide's `webhook_last_at`, `account_name`, `label` and `notify_*`**, so "No webhook received yet" can't be shown.
  - **One-page readers:** `fetchPage(path, key, params)` in `lib/api/paginate.ts` reads one page of a paginator nested under `key` and drops empty filters; the four tabs above ask for one large page and say "Showing the latest N of M" when there are more.
  - **Paging is in the browser, not the API.** Every list is already read whole, so `RecordsView` slices it with `usePagination` (15 a page, `pageSize` to change it) and draws `ui/Pagination` under the table with the "1–15 of 312" count. Searching resets to page one, and turning the page scrolls the table back into view.
- **Layout:** `(app)/layout.tsx` = `AuthGate` + `AppShell` for every signed-in section. `ui/RouteTabs` renders link tabs (the agent header and Records).
- **Generic hooks:** `useAsync(load, deps)` for read-only requests (`refreshing` is true during `reload()`), `useClipboard`, `useCountdown`, `usePagination(rows, pageSize, resetKey)` for in-memory paging, `useDismiss(open, ref, onDismiss)` (outside press or Escape; `Menu` and `Popover` both use it). `DropdownSelect` is the pick-one dropdown (sort and category filters) on `Menu`, whose `scroll` caps a long list and opens it on the checked item. The UI kit also has `Switch`, `Select` (native), `QrCode`, `Pagination`, `Popover` (hover or click, can hold controls), `FloatingPanel` (a click-open panel in a portal, so a scrolling sidebar can't clip it — the bell) and `RowMenu` (a table row's (…) menu in a portal: **use it, not `Menu`, inside `DataTable`**, whose `overflow-x-auto` wrapper clips `Menu`'s dropdown). Response helpers (`pickList`, `pickOne`, `toBool`, `toText`, `toNumber`) are in `src/lib/api/pick.ts`.
- **Handoff v2 (2026-12-09, `docs/frontend-handoff-v2-2026-12-09.md`) replaced the Dec 6–7 handoff:** no new pages; everything lives in screens the app already had (Briefing, Workbench, Agent hub, the agent's Workflows tab, Records, Settings, the connectors), and many v1 routes 404. The sidebar is `MAIN_NAV` alone — no Autopilot or Customers & campaigns groups, no count badges (the notification bell came back on 2026-12-23, see Notifications below). The rework ran in seven phases (`docs/handoff-v2-rework-plan.md`, done 2026-12-10) and every Dexisphere item on v2's Build checklist is ticked; the Creativeklux, Woxelo and Ebunode items belong to those apps' repos. Backend faults found along the way are in `docs/backend-issues-2026-12-08.md`.
  - **Removed in rework phase 1:** every `/autopilot/*` page (automations, builder, runs, fixes, value, suggestions, employees, hire, connections, inbox list and email page), the bell, `/notifications`, the nav badges, `useListedAgents` (role agents are ordinary agents in v2) and every caller of a removed route. **Old links redirect** so mail and chat already sent don't 404: `src/app/(app)/autopilot/[[...rest]]/page.tsx` sends automations/runs → Records › Schedules, fixes/suggestions/value/inbox → Briefing, inbox/setup → Settings › Inbox assistant (keeping `?mailbox=`), employees/hire → Workbench, employees/connections → Agent hub; `/notifications` → Briefing.
  - **Netsprin apps & APIs** (rework phases 1 and 5; `data/connectors/apps.ts`, category `apps`, shown first on Plugins). Creativeklux, Woxelo and Ebunode are plain OAuth connectors: `connect: /connectors/{app}/redirect` → `{auth_url}` in a popup (`useOAuthPopup`, the same `dexisphere-connector` message as Google's), status from `/connectors` (seen 2026-12-10: `{key, category: "apps", auth: "oauth", store: "dexi_api_connections", connect, connected, status}`), Disconnect = `DELETE /connectors/{key}`, which switches the key off in the app too. A connected row adds `tokens_this_month` and `usd_this_month`, which `applyModernRows` turns into the card's detail, "12,480 tokens this month · US$3.12"; `needs_action` + `error` is Needs attention. **Any API** (`custom_api`, `auth: "custom_api"`) is the fourth card: `/connectors` reports `count` ("1 API"), and its button (Add an API / Manage APIs) opens `ApiConnectionsModal` through the connector flows (`flows.manageApis`, dialog kind `apis`) — list, add, edit, test, on/off and remove on `/connectors/apis`, rows with a `preset` left out. The Social media posting ideas carry the `creativeklux` platform and stay `blocked` — no chat tool reaches the apps.
  - **Any API, probed 2026-12-08 on `/automation-connections`** (now `/connectors/apis`, `services/apiConnections.ts`, which drops rows with a `preset`): POST → 201 `{status, connection}`; a private address is **422 "That address cannot be reached from Dexisphere."**; `basic` takes the secret as `username:password`; `…/test {method, path}` → `{message: "It works.", response: {status, body}}`; PUT → `{connection}`; DELETE → "Connection removed. Steps that used it will pause and ask you." **These rows date themselves `"2026-12-08 14:05:19"` (UTC, no zone)**, so their normaliser runs every date through `toUtcIso` (`lib/api/pick.ts`); do the same for any route that answers that way.
  - **Briefing is where everything waits on the user** (rework phase 2; `components/briefing`, `services/briefing.ts`, `lib/briefing/`). A need may carry `draft` `{to, subject, body, has_placeholder}` (editable in the card, `NeedDraft`, with `PlaceholderNote` under it) and `actions` `[{label, method?, path?, primary?, sends_draft?, asks?, link?}]` (`NeedActions`); the older kinds (task, deal, reply, appointment, watch) bring none and keep the agent-instruction buttons. **One runner, `useBriefingAction`:** `link` navigates; `asks: "instruction"` opens a one-line box and sends `{instruction}`; `sends_draft` sends the edited `{subject, body}`; an edited `reply_approval` is `PUT /replies/{ref}` first; otherwise `method` + `path` with no body. It toasts `message` (with "Open agent" when the answer names one), and a failure (422: a placeholder left, a send that failed) stays on the card as an `Alert`. **Paths and links are data, so `lib/briefing/actions.ts` checks them**: a path must be a plain `/…` under the API base (anything the client would treat as absolute would carry the Bearer token off-site), a link must stay in this app, and an action with neither is dropped with a console warning. Worth knowing lines can be a `suggestion` with Automate it / Not useful (`BriefingKnow`). After any action, and on Refresh, it reads `?refresh=1`; it also re-reads every 5 minutes with the tab visible. A need card is keyed by its draft, so a Rewrite's new draft replaces the old edits. Seen live 2026-12-10: a `reply_approval` with `actions` `[{label: "Approve & send", method: "POST", path: "/replies/1/approve", primary: true}, {label: "Reject", …}]` and a draft whose placeholder reads `[placeholder: suggest date/time]`. The Replies page is gone (`/customers/replies` → Briefing); `services/replies.ts` keeps only `updateReply`.
  - **Inbox assistant** is Settings › Inbox assistant (`/settings?section=inbox&mailbox=`, `inbox/setup/InboxAssistantPanel`, `services/inboxAssistant.ts`, `INBOX_SETUP_HREF`/`inboxSetupHref` in `data/inbox.ts`). Waiting emails are Briefing items; there is no inbox list.
    - **Setup** is one form per mailbox (`useAssistantForm`, `lib/inbox/assistantForm.ts`): edits stay local behind a sticky Save bar and `patchFrom` sends only what changed; the on/off switch saves the moment it moves. **`priority_label`/`review_label` are label *names*, not booleans** (probed 2026-12-08: strings, `""`/`null` accepted) — the UI shows switches, off sends `""`, on sends the saved name or the backend's default ("High Priority", "Needs Review"). A new category's key is slugged from its label at save (`keyFor`); only the user's own (`custom: true`) can be removed (`{remove: true}`), the defaults switch off. Send on its own needs Draft replies and `can_send`; label switches show only with `can_label` (Gmail). The SMTP block shows for `custom` mailboxes (or any that can't send) and goes as one: host, port and encryption together.
    - **Validation, probed 2026-12-08** (bad bodies, nothing saved): priority is `high|medium|low` (lower case); SMTP encryption is `ssl|tls` only — **`none` is refused for SMTP** though IMAP takes it; `POST /mailboxes` accepts `smtp_host`, `smtp_port` (int) and `smtp_encryption` for custom servers (`MailboxServerFields`); `/redraft` requires `instruction`; a missing id is 404 "Email not found." / "Mailbox not found.". `/mailboxes` rows now carry `can_send`, `can_label`, `assistant_on` (the "Assistant on" pill and the Assistant link in `MailboxesModal`); `/mailboxes/providers` adds per-provider `smtp` defaults (custom has none). No mail has been sorted on the probe account, so the item fields are the doc's — check them against the first real item.
  - **Forms, sequences, newsletters and one-sends** (handoff v2, rework phase 6) live in Records: the forms manager under Customers, the rest as Campaigns sub-tabs; routes in `data/campaigns.ts` (`FORMS_HREF`, `campaignsTabHref`, `SEQUENCES_HREF`, `NEWSLETTERS_HREF`, `ONE_SENDS_HREF`, `NEW_SEQUENCE_HREF`, `formHref`, `sequenceHref`). The old `/customers/forms|sequences|newsletters|replies` paths redirect (`app/(app)/customers/[...rest]`); `/customers` itself → Records › Customers. Shared pieces: `campaigns/SenderPicker` (`GET /senders` → mailboxes first, then SMTP accounts, which say "Replies can't be detected"; `PACE_NOTE` gives the pace and the plan's allowance; the value is `"mailbox:1"`/`"mail_account:16"`, sent by `senderIds` as one id plus `null` for the other; a form shows `defaultSender` until the user picks), `PlaceholderNote` (also in Briefing's drafts), `MergeTagChips` (insert at the caret of the last focused field), `ui/CopyField`, `ui/SwitchField` and `useActiveToggle` (per-row on/off with rollback). Lists in the `{<key>, page, last_page, total}` shape go through `pagedOf` (`lib/campaigns/paged.ts`); every row date goes through `toUtcIso`.
    - **Forms** (`components/capture`, `services/captureSources.ts`): cards, the editor (`lib/campaigns/captureForm.ts`), and `/records/customers/forms/{id}` with the secret link, steps, the Google Forms Apps Script, Send a test and that form's captures (`<details>` rows showing every answer). **There's no single-source GET**, so a form's page finds itself in the list. **`follow_up_scores` comes back as an array but is sent as `"high,medium"` and can't be empty** (probed: `""` → "must be a string"), so a picked sequence needs at least one score. No list makes a new one on create. Sheets logging uses the `sheets` connector's state and offers `ConnectorActions` in place when it's off.
    - **Sequences** (`components/sequences`, `useSequenceForm`, `lib/campaigns/sequenceForm.ts`): `/new` and `/{id}` share one builder; steps carry a client `uid` (the API's `key` is `s1`, `s2`…). Switch on saves first when anything changed; a refusal (a placeholder with approval off) shows in the backend's words. Write it for me → `POST /sequences/draft` (slow, paid, never retried) → opens the saved draft. People: enrollments with Stop, and Add people from a list, picked customers (`/leads` read whole, filtered here) or a pasted list (`parsePeople`). **The enrollment row and its status values are unconfirmed** (no enrollment on the probe account), so there's no status filter and unknown statuses show as written.
    - **Newsletters** and **One-sends** (`components/newsletters`: `NewslettersView` with its issues, `OneSendsView` with one-sends — `MailingHistory kind=`, `services/newsletters.ts` + `mailings.ts`, `useMailingDraft`): newsletter cards (subscribers, issues, signup on/off, Signup → link + `embedSnippet`), the editor modal (AI draft from a topic, merge tags, test, schedule via `datetime-local` → UTC, Send now behind a confirm — every action saves first) and the history (drafts edit/delete, scheduled/sending cancel). An issue sends as its newsletter's sender; a one-send picks a list and a sender. A newsletter with no list makes its own; deleting one keeps the list.
    - **Probed 2026-12-08** with throwaway rows (a form, a sequence, a newsletter with an issue — each read back and deleted, the auto-made list too; nothing activated, sent or tested): every write answers `{source|sequence|newsletter|mailing}`; deletes answer a message or `{status}` alone; sender ids, `list_id`, `follow_up_sequence_id` and `about` accept `null`; `send {at}` must be a date ≥ now; `/test {email}` must be an address; a missing reply is 404 "Email not found.". No capture, reply or enrollment row exists yet, so those fields are the doc's.
  - **Automation flows** (`services/autopilot.ts` = `GET /automations/{id}` and `/test`; `automationRuns.ts` = runs, one run, replay; `lib/autopilot`, `components/autopilot` = `RunStepRow`, `RunSummary`, `TemplateText`, `KeyValueRows`). **Not `services/automations.ts`**, which is an agent's own scheduled jobs. They show in the agent's Workflows fold (`FlowPlan`, `FlowRuns`, `RunSteps`); building and changing happen in chat.
    - **Probed 2026-12-08 with one throwaway draft:** `GET /automations/{id}` = `{automation, step_stats, versions: [{version, change_note, created_at}], runs}` (`/automations/{id}/versions` is a 404). A test answers `{run: {…, graph: {steps}}, steps}` with steps `simulated` and isn't listed under runs; run dates are ISO with Z, everything else zone-less (`toUtcIso`). Runs are a Laravel paginator under `runs`.
  - **Workbench role cards** (rework phase 3; `components/roles`, `services/workbenchRoles.ts`, `lib/roles/normalize.ts`, `data/roles.ts`, `types/workbenchRole.ts`). `GET /workbench/roles` (15, read live 2026-12-10) → `{roles: [{role, label, default_name, category, about, outcomes[3], needs[], missing[], ready: "ready"|"partly", default_schedule: {days, hour, minute}, needs_duties}]}`; `category` is one of our filter names or "Custom" (`roleLook` gives Custom a neutral cover). `RoleCard` is the workflow tile's cover art (eyebrow, ✓ Ready / ◌ Partly, label, about, three ✓ outcomes) with the label, a "Role" tag and Set up under it; the title stretches over the tile and opens the dialog. **While `missing` isn't empty the button is the fix** (`NeedFix`): Creativeklux, Woxelo, Ebunode and a mailbox connect in place through the connector flows (`NEEDS[need].connector`), payments link to Records › Payments; `missing[]` is prose ("Connect Creativeklux in Connectors"), so `missingNeeds` matches each `needs` key inside it, and after a connect the roles are read again (`WorkspaceConnectorFlows`'s `onChanged`). `RoleSetupModal` ("Set up a/an {label}", `setUpTitle`): name (default prefilled), "Anything extra for them to do" (required when `needs_duties`), `ScheduleField` (Mon–Sun, 1 = Monday, and a time in the user's own zone), "Reports to you on WhatsApp after each run." → `POST /workbench/roles/{role}/start {name, duties?, schedule}` → toast `message`, re-read the agents store, open `/agents/{id}`; a 422 shows its message and, with `missing`, the fix (`StartRoleError`). Nothing was started on the probe account, so the 201 `agent` shape is the doc's.
  - **Notifications** (handoff 2026-12-23, "Notifications (bell & settings)"): **the bell is back**, **at the top right of every page** on desktop — Home's hero draws it beside the token balance, an open agent's header row ends with it, and every other page gets `TopBar` (`AppShell`'s first grid row, over `<main>`, empty on those two; it carries the token balance too) — and in the phone header; **not in the sidebar or the rail** (removed 2026-12-23) (`NotificationBell`, a `ui/FloatingPanel` ~400px wide, ≤70vh). One shared unread store (`lib/notifications/unread.ts`): `GET /notifications/unread-count` on load, every 60s while visible and on focus; every other bell route answers `unread` and feeds it. Red badge, "99+" above 99. The panel: Mark all as read, a gear to Settings › Notifications, All/Unread tabs, group chips (Agents = `agent`, Ongoing work = `autopilot`), 20 a page with Load more (`useNotificationFeed`), time from `updated_at` (grouped bursts move on), ×count, and a (…) menu (Mark as read · Delete, no confirm). Opening marks read without waiting and follows `link` (`lib/notifications/links.ts`): a `/…` path in the app, an `http(s)` URL in a new tab, anything else dropped. A 404 on read/delete removes the row quietly. **Settings › Notifications** (`?section=notifications`; `/settings/notifications` redirects there): In the app (bell), Email (+ "Send emails to", empty = `null` = the account email) and Chat master switches, and per-group tables with Bell, Email and Chat columns (a switched-off channel greys its column). Each control saves alone with only its own field; the PUT answers the whole settings, which replace the form (an older answer never undoes a newer save), and a failure rolls back. Event labels come from the API; group headings are ours (`data/notifications.ts`: `autopilot` → Ongoing work, `agent` → Agents). **Settings › Mailboxes** (`?section=mailboxes`, `MailboxesPanel`, `MAILBOXES_HREF`) lists them through `plugins/MailboxList` — shared with the Plugins dialog — with Working / Not working, an "Assistant on" tag linking to that mailbox's Inbox assistant (else "Set up assistant"), Test and Remove; Add mailbox is `MailboxModal`, whose Other (IMAP) form carries the SMTP host, port and encryption.
  - **Backend link targets:** links in notifications and briefings are paths in this app. `/appointments`, `/payments` and `/customers` are server redirects into Records; `/records?tab=<section>` goes to `/records/<section>` and `/agents/{id}?tab=workflows|plugins|settings` to that tab; `/autopilot/*` and `/notifications` redirect as above.
  - **Unsubscribe:** `src/app/api/unsubscribe/[trackCode]/page.tsx` (a page; `/api` is just a folder here), outside `AuthGate`, posts `{email}` to `{API_ROOT}/unsubscribe/{track_code}` on arrival (`services/unsubscribe.ts`). GET there is 405; an unknown address is 404 `{success: false, message: "Email not found in our system"}`. `/api` is in `PRIVATE_PATHS` so crawlers keep off.
  - **v1 probes that still hold** (2026-12-08): `/automation-fixes` (`{pending, fixes}`) is a Laravel paginator; `/captures`, `/replies` (+ `waiting`) and `/mailings` are `{<key>, page, last_page, total}`; `/sequences` and `/newsletters` are plain arrays under their own key; `/capture-sources` is `{sources, kinds}`. Rows dated `"2026-12-08 14:05:19"` (zone-less UTC) go through `toUtcIso`. The v1 list routes v2 removed (`/automations`, `/automation-suggestions`, `/employees`, `/automation-connections`, `GET /notifications`, `/inbox`, …) answer 404 "Route not found.".
  - **Probing:** `.env.local` holds `PROBE_TOKEN` and `PROBE_USER_EMAIL`/`PROBE_USER_PASSWORD`; on a 401 from `GET /user`, `POST /login` and write the new token back. GETs only unless a write is the point.

# Project purpose

This is a rebuild of the **Agents** section of Macrid, a marketing and sales platform — and, increasingly, a general agent app that happens to be strongest at Macrid's work.

- **Backend:** it calls the **same endpoints** as Macrid, so behaviour stays the same. Do not invent new endpoints; the contract is below.
- **Design:** the UI does not copy Macrid. It should be finer, more modern and more polished.
- **Light and dark mode are required.** Every component must work in both. Use theme tokens (CSS variables) instead of hard-coded colours, and never ship a component that has only been checked in one theme.
- **Auth:** the clone has its **own Login page** (and registration) that uses Macrid's auth endpoints (`POST /login`, `POST /register`, `GET /user`, `POST /logout`). It does not share a session with the main Macrid app.

**The goal is for agents to do the work people currently do by hand — starting with the Macrid app, but not ending there.** Instead of clicking through Prospect Finder, Outreach, CRM and the rest, the user tells an agent what to do and the agent does it.

**The scope is everything an AI can usefully do; the focus is what Macrid does.** Those are two different statements and both matter:

- **Focus:** the Macrid areas below are the spine of the product. They are what the backend's tools actually reach, what the Records section shows, and what a feature is measured against first. Anything that makes an agent better at prospecting, funnels, outreach, the CRM, deliverability or analytics wins over anything that doesn't.
- **Scope:** an agent is not limited to those areas, and neither is the catalogue. The day's own admin, money that passes through the inbox, study, home and wellness routines are all fair game — see the workflow categories in `src/data/ideas`. A user who hands one agent their pipeline and another their morning briefing is using this exactly as intended.
- **The test for anything outside the focus** is whether an agent can really do it with the tools and connections it has. Build it when it works end to end, mark it `blocked` when it needs a connector nobody has built, and don't ship a category that only pretends. Honesty about what works beats breadth.

## Macrid app areas agents should cover

These are folders under `Macrid/app/(dashboard)/`. The idea categories in `src/types/idea.ts` are named for users, not for these folders; the mapping is in the static-data notes above.

| Category | Macrid area | Examples of manual work today |
|---|---|---|
| Customer sourcing | `prospect_finder` | Search for leads (Google Places, LinkedIn sources) |
| Page building | `funnel-campaign` (ai-funnel-builder, templates, domain-setup, statistics) | Build funnels and landing pages |
| Message sending | `multi-channel-outreach` (email, sms, whatsapp) | Send campaigns and follow-ups |
| Pipeline handling | `crm` (leads, deals, companies, lists, tasks, appointment, mail, team) | Manage the pipeline, tasks and appointments |
| Message sending, Customer sourcing (no heading of its own) | `email-deliverability-check` | Check email health |
| Spread across Message sending, Customer sourcing, Business growth… (no heading of its own) | `analytics` | Read and report on performance |
| Content & research | `ai-content-generator`, `white-label`, `settings` | Content, branding, account |

Beyond them, with no Macrid area behind them: Work productivity, Business growth, Money handling and Reminders.

# Macrid reference (so you don't have to scan it again)

The original codebase is the sibling folder `../Macrid` (Next 16.0.7, JavaScript). The agents section is in `Macrid/app/(dashboard)/agents/`. The API layer is in `agents/_data/agentsApi.js` and `agents/_data/channelsApi.js`. Shared helpers are in `Macrid/lib/axios.js`, `lib/connectionsApi.js` and `lib/connectors.js`.

This clone uses TypeScript, a `src/` folder and Next 16.3.5.

## Backend basics

- **Base URL:** built in `src/lib/api/config.ts` from `NEXT_PUBLIC_API_HOST` (`https://api.dexisphere.com`) and `NEXT_PUBLIC_API_USEREND` (default `dexisphere-userend`): `USEREND_URL = {host}/api/{userend}` for the `api` client (auth routes included), `API_ROOT = {host}/api` for public routes. The old `NEXT_PUBLIC_API_URL` (a full userend URL) still works when no host is set. Default headers are JSON (`Content-Type` and `Accept: application/json`).
  - **Moving to Dexisphere (2026-09-17):** `dexisphere-api` is a copy of Macrid's Laravel app (internal names kept) on a **schema-only database**, so no Macrid account exists there and users register again. Switch areas one at a time, starting with register and login.
- **Auth:**
  - `POST /login {email, password}` returns the token in `token`, `access_token` or `data.token`.
  - The token is stored in `localStorage` under `token` and sent as `Authorization: Bearer <token>`.
  - `GET /user` returns the current user. `POST /logout` logs out. `POST /register` creates an account.
- **Profile** (Macrid's `settings/account`): `POST /profile-update/{userId}` as multipart with `{name, username, email, phone, city, country, _method: "PUT"}` — a **full update**, so every field goes with every request or the missing ones are blanked. `picture` is optional and takes a **hosted gallery URL string, not a file**: upload to `/gallery` first. `username` is required, so an account without one sends the address's handle.
- **Password:** `PUT /password-update/{userId}` with `{current_password, new_password, password}` (the new one twice).
- **Plan:** `GET /package` returns the account's **own** plan at `data` — `{name, num_tokens, num_emails, num_whatsapp, num_sms, num_email_verifications, num_funnel_campaigns, num_lead_search, num_custom_domains, num_teams, remove_branding ("Yes"/"No"), num_resells}`. `POST /upgrade-account {code}` applies a licence code. Both confirmed on `api.dexisphere.com` (401 without a token, 2026-09-18).
  - **Nothing lists the tiers** (`/packages` and `/plans` 404) and **nothing reports usage** (`/usage`, `/token-usage` and the rest 404 in Macrid's probes), so the catalogue is static and the UI states allowances, not consumption.
- **401 handling (axios interceptor):**
  - `/login`, `/register` and `/logout` are skipped.
  - If `error` contains "run out of token", show an "upgrade your plan" warning and do **not** log the user out.
  - Log out only when `message` is exactly "Unauthenticated.". Before redirecting to `/login`, save the current path to `localStorage.redirectAfterLogin`.
- **A 200 can still be a failure.** Always check the body: `{status: false}` or `{success: false}` means it failed, and the reason is in `errors`.
- **Error text, in order of priority:**
  1. A plain string body
  2. The first message in `errors` (Laravel validation, `{field: [msg]}`)
  3. `error` (app-level, e.g. token exhaustion)
  4. `message`
  5. `"<fallback> (HTTP <status>)"`
- **Laravel types:** ids are numbers, so convert them to strings in the client, because they are used as URL segments and React keys. Booleans may arrive as `0`/`1`, so coerce them.

## Agent endpoints (all confirmed against the live API)

| Method and path | Body | Response |
|---|---|---|
| `GET /agents` | – | `{status, agents: [row]}`. Not paginated. Ordered newest-created first. |
| `POST /agents` | `{name?, instructions?, model?, is_active?, sending_enabled?}` | `{status, message: "New agent was created.", agent: row}` |
| `GET /agents/{id}` | – | `{status, agent: row, stats: {messages, actions_total, sent_last_24h, blocked_last_24h, last_action_at}}` |
| `PUT /agents/{id}` | Only the changed fields (allowlist above) | `{status, message: "Agent updated.", agent: row}` |
| `DELETE /agents/{id}` | – | `{status, message}` |
| `POST /agents/{id}/chat` | `{message, conversation_id?}` | `{status, reply, instructions_updated: bool, instructions: string\|null, tokens_charged, tokens_remaining, using_own_key: bool}` |
| `GET /agents/{id}/messages` | – | `{status, messages: [{id, role: "user"\|"assistant", content, created_at}]}`. Oldest first, whole thread, not paginated. |
| `GET /agents/{id}/actions` | – | `{status, actions: []}`. An activity log of what the agent did. It stays empty and `stats.actions_total` stays 0 even after `create_list`/`add_to_list` (tested 2026-09-15), so the row shape is unknown. |
| `POST /agents/{id}/sending` | `{enabled: bool}` (required; 422 without it) | `{status, message: "X has stopped sending. It can still research and draft.", agent: row}` |

**Agent row:** `{id, user_id, tenant_id, name, instructions, model, is_active, sending_enabled, created_at, updated_at}`.

**Agent quirks:**
- **The brief is `instructions`.** Macrid's UI calls it "description". Sending `description` is silently dropped.
- **There is no `category` column**, so `categoryOf` infers one from the name and brief.
- **Favourites are real now** (2026-09-18): `POST /agents/{id}/favorite`, the sibling of `/sending`. The clone sends `{favorite: bool}`; `toggleFavorite` in `actions.ts` is optimistic with rollback, and the old browser-only store (`lib/agents/favorites.ts` + `useFavorites`) is gone. **`PUT {favorite: true}` still does nothing** — use the route.
  - **The column is `is_favorite`** (seen in the row: `"is_favorite": 0`) and it holds an int, so `setAgentFavorite` posts **1/0 under both spellings**: `{favorite: 1|0, is_favorite: 1|0}`. Sending only `favorite`, and sending JSON `true`, both came back 0 — an absent or unread field reads as false, which turned every click into an unfavourite.
    - If it still answers `"is_favorite": 0`, the next things to rule out are a **route that toggles and ignores the body** (then post nothing and let the response drive the star) and a **string comparison** (`"1"`, as `/integrations` wants for `status`). The payload is the only line that changes either way.
  - **The response only overrules the click when it carries the flag.** `setAgentFavorite` merges the requested value onto the returned row unless it reports `favorite`/`is_favorite`, because a row that leaves the field out normalises to `false` and would silently undo the star. A bare toggle that answers without a row keeps the requested value too.
  - Reads come off the agent row the same way. **If `GET /agents` omits the column, stars won't survive a reload** — that's a backend gap, not something the client papers over.
- **Create from a task:** Macrid posts only `{instructions: task}` and the backend names the agent.
- **`POST /chat` can rewrite the agent's own instructions.** When `instructions_updated` is true, update the local agent with the new `instructions` and do **not** send a PUT, because the backend has already saved it.
- **No real reply field besides `reply`.** `message` in a response is the status line, never the reply.
- **Chat has no attachment field.** Upload images to `/gallery` first, then append their URLs to the message text. Macrid appends: `"\n\nAttached images (already hosted, open these URLs to view them):\n- name: url"`.
- **History is per agent, not per conversation.** `conversation_id` doesn't split history, and no endpoint lists or loads past conversations, so every message is added to the end of one thread. The clone doesn't send `conversation_id`; "New conversation" copies the agent instead (see Chat above).
- **One request per chat turn.** No streaming, SSE or polling.
- **Sort order:** Macrid re-sorts the list by `updated_at` for "Recents". Sort options on the catalog are: edited, created, name A–Z, name Z–A.
- **`sending` is a kill switch, not a send button.** It sets `sending_enabled`; a stopped agent still researches and drafts. Show it beside "active" in settings, together with `stats.blocked_last_24h`.

## Channel endpoints (WhatsApp, Telegram, browser extension)

`{provider}` is `whatsapp`, `telegram` or `extension`. The agent id goes in the path, never in the body.

| Method and path | Body | Response |
|---|---|---|
| `POST /agents/{id}/{provider}/connect` | none | A pairing code (details below) |
| `GET /agents/{id}/{provider}/status` | – | `{connected: bool, channels: [{id, status: "pending"\|"active"\|…, label, number, last_message_at}]}` |
| `DELETE /agents/{id}/{provider}/{channelId}` | – | `{status, message: "WhatsApp disconnected."}`. Also deletes a pending row. |

**Connect responses:**
- **whatsapp:** `{code: "2CPQDL", number: "+17653965227", expires_in: 900, instructions: "Send this message to +1…: LINK 2CPQDL"}`
- **telegram:** `{code, bot: "MacridAgentBot", expires_in: 900, deep_link: "https://t.me/MacridAgentBot?start=CODE", instructions}`
- **extension:** `{code, expires_in: 900, instructions: "Open the Macrid extension and enter this code…"}`

**Pairing flow:**
1. The message the user sends is `LINK <CODE>`. The webhook matches on the word "LINK".
2. There is no WhatsApp deep link from the backend; build `https://wa.me/<digits>?text=LINK%20CODE`.
3. Show the code with a QR code of the shortcut link and a 15-minute countdown, and offer a new code when it expires.
4. **Reset the countdown for every new code.** Macrid has a bug where it doesn't.
5. The link completes on the backend through a webhook, so the client has no callback. Poll `status` with backoff (2s, then 5s, then 10s) until the code expires, and stop once `connected` is true.

**Status quirks:**
- **Asking for a code creates a `pending` row immediately.** A row existing does not mean the channel is linked; only rows in states other than pending, expired, revoked, failed or disconnected count.
- **`number` arrives masked** (`••••••••••2736`). Treat it as a label only, never as a dialable number.
- **One agent can have several channel rows.** Disconnect works per row, by id.

**Not ours to call:** `/connectors/whatsapp/webhook`, `/connectors/telegram/webhook`, `/connectors/extension/pair`, `/connectors/extension/capture` and `/connectors/extension/chat` are called by the providers and the extension.

**SMS and email channels** are listed in the Macrid UI, but there are no routes for them yet.

## Workspace connections (Plugins screen)

Connections belong to the user's workspace, not to one agent.

- **Read:**
  - `GET /connectors` (the newer route; may 404). If it fails, fall back to `GET /integrations`.
  - `GET /platform-apis` holds AI keys and Google Places, which `/connectors` does not report.
- **OAuth:**
  1. Open a blank popup inside the click handler, before any `await`, or the popup blocker will stop it.
  2. `GET <connector.connect>` (e.g. `/connectors/google/redirect?service=gmail`) returns `{auth_url}`. A provider the server has no keys for answers (seen on the since-removed `/social/redirect`) **422 `{status: false, message: "Meta is not configured on this server."}`**, which `assertEnvelope` turns into that exact message.
  3. Point the popup at that URL, then read connections again.
  - **The callback posts `{source: "dexisphere-connector", ok, message}`** and closes — confirmed by reading the live `/connectors/google/callback` page (2026-09-26). `useOAuthPopup` matches that source; it also still accepts the old `macrid-connector` until the rename is known to have reached every route.
    - **A wrong source fails silently, not loudly**: the message is ignored, the popup-closed poll settles the flow as `ok: false`, and connections still refresh — so the card updates while neither the success line nor the backend's reason ever appears. If an OAuth connect ever "works but says nothing", check this first.
- **API key:**
  - `POST /connectors/{key}/api-key` with only the credential fields, on the newer route.
  - Otherwise `POST /integrations {service, ...fields, status: "1"}` on the legacy route.
  - Keys stored in `platform_apis` always go to `POST /platform-apis`.
- **Disconnect:**
  - `DELETE /connectors/{key}` on the newer route, or `DELETE /integrations/{recordId}` on the legacy route.
  - For `platform_apis`, `POST /platform-apis` with that provider's fields set to empty strings.
- **Search quota:** `GET /places/search-usage` (fallback `/search-usage`).

### Google services and mailboxes (backend note, 2026-09-23)

Reading Gmail needs Google's *restricted* scopes (a paid yearly CASA audit), so **Gmail connects for sending only (`gmail.send`) and mail is read over IMAP**. All the routes below are live on `api.dexisphere.com`; the payloads were seen 2026-09-23:

- `GET /connectors/google/services` → `{services: [{service, label, does, status: "active"|"disconnected", account, expires, error}]}`. `expires` is the access token's and the backend refreshes it, so a past date isn't a disconnect. **Drive, Sheets and Docs share `drive.file`**, so connecting one turns all three on.
- `GET /mailboxes/providers` → `{providers: [{key, label, needs: "app_password"|"host", help, defaults: {host, port, encryption: "ssl"}}]}`; `custom` is the one that `needs` a host. `GET /mailboxes` → `{mailboxes: []}` (no row seen yet).
- `POST /mailboxes` failures come back as `{status: false, message}` ("connection failed", or the php-imap notice while the extension was missing). A successful connect hasn't been seen yet.

- **Google** (one OAuth grant per service, each asking only for its own scopes): `gmail` (send), `calendar` (`calendar.events` + `freebusy`), `drive`, `sheets`, `docs` (all `drive.file`: files the app made or the user picked — it can't list or search the Drive), `contacts`, `gbp`. A hidden `gmail_read` appears only if the backend sets `GOOGLE_ALLOW_RESTRICTED`.
  - `GET /connectors/google/redirect?service=…` → `{auth_url}`; the callback is `/connectors/google/callback`.
  - `GET /connectors/google/services` gives every service's live status; `applyGoogleServices` lets it overrule `/connectors` for any connector with `googleService`.
  - `POST /connectors/google/disconnect {service}` drops one service **locally** (Google has no per-service revoke); only `service: "all"` revokes at Google.
- **Mailboxes** (IMAP + app password; Gmail, Outlook, Yahoo, Zoho or a custom server): the `mailbox` connector, `store: "mailboxes"`, with its own `MailboxModal` (add) and `MailboxesModal` (Test / Remove per row), opened from `ConnectorFlows`.
  - `GET /mailboxes/providers` (host, port, app-password steps per provider; "custom" is always offered), `GET /mailboxes`, `POST /mailboxes {provider, email, password}` (custom adds `host, port, encryption, validate_cert`), `POST /mailboxes/{id}/test`, `DELETE /mailboxes/{id}`.
  - The backend **tests the login before saving** and strips spaces from the password, so a saved mailbox already works. Disconnecting the connector removes every mailbox, one at a time.
  - The agent's `read_inbox` uses the first active mailbox (or one named with `mailbox`), then `gmail_read`, then Outlook, and treats every message body as untrusted.
- **Connector catalogue** (names, logos, auth type, fields, connect route): copy it from `Macrid/lib/connectors.js`.

## Media upload (chat attachments)

- `POST /gallery` as multipart form data, field `file`. Set `Content-Type: multipart/form-data` yourself, because the default JSON header breaks the upload.
- Returns `image_url`, `image_name`, and so on.
- Macrid allows at most 4 images per message.

## Macrid screens (what to rebuild)

- **`/agents` (Home):**
  - A composer: type a task (with dictation and image attach), and it creates an agent, then redirects to `/agents/{id}?c=<conversationId>&intro=1&task=…&img=…`.
  - Below it, idea cards grouped by category. Clicking a card fills the composer.
- **`/agents/all`:** search, sort, grid/list toggle, Create agent. Each agent has a menu with rename, clone ("<name> copy"), copy ID and delete (confirm first).
- **`/agents/[id]` (chat workspace):**
  - Side panel: new conversation, Chat, Workflows, Plugins, Customize, Channels, plus invite, what's new and feedback.
  - An empty-state greeting and suggestion chips.
  - Each message has copy and read-aloud buttons.
  - URL parameters: `?task=` fills the draft, `?send=1` sends it automatically, `?img=` attaches images.
- **`/agents/[id]/workflows`:** idea cards. "Send to chat" opens the chat with `?task=<description>&send=1`.
- **`/agents/[id]/plugins`:** a Connectors tab (connections above) and a Skills tab. Skills are static data today; "activate" drafts `/<slug>` in the chat.
- **Settings modal:**
  - **General:** model, clone, delete. Add the `sending` switch here.
  - **Personalization:** name and instructions, saved with PUT.
  - **Channels:** the pairing flow above.
  - **Sharing, Security, Usage, Developer:** placeholders today. Use `stats` from `GET /agents/{id}` for usage and activity.

**Static data to port** from `Macrid/app/(dashboard)/agents/_data/`:
- `ideas.js` (categories and task ideas)
- `skills.js`, `platforms.js`, `surfaces.js`
- `greetings.js`, `intro.js` (the first message for a new agent, built on the client)

**UI with no backend yet (keep it local or hide it):** model choice, voice, memory, sharing, security, webhooks, folders, favourites, feedback, skill upload, connector requests, the conversations list (in the clone, past conversations are the earlier copies of the agent).

## Agent tools (backend, confirmed 2026-09-15)

The agent runs **server-side with real tools**, so it does the CRM and outreach work itself. The clone only sends chat turns and never calls the CRM or outreach endpoints below. An agent listed its tools when asked:

- **Records:** search_leads, read_lead, search_contacts, search_companies, create_lead, update_lead_status, update_record, delete_records, find_duplicates, merge_duplicates, score_leads
- **Lists:** list_lists, create_list, add_to_list
- **Pipeline:** list_deals, create_deal, move_deal_stage, pipeline_summary
- **Tasks and calendar:** create_task, list_tasks, complete_task, list_calendar_events, book_appointment, list_appointments, reschedule_appointment
- **Outreach:** send_email, send_sms, send_whatsapp, list_mail_accounts, verify_emails, check_sending_domain, check_email_copy, list_campaigns, campaign_recipients, campaign_performance, read_inbox
- **Prospecting and funnels:** find_prospects, list_funnels, create_funnel, update_funnel
- **Automation and account:** schedule_automation, list_automations, cancel_automation, plan_usage, check_connections

Chat turns cost tokens: `tokens_charged` and `tokens_remaining` come back on every reply, and `using_own_key` is true when the user's own AI key paid for it. `sending_enabled` very likely blocks the send_* tools (inferred from the switch's message, not tested).

## CRM and outreach (what agents operate)

Read from Macrid's frontend; the backend itself was not read. The agent reaches these through its tools above. The endpoints show what each action does and what receipts could show.

**Base URL:** `https://api.macrid.com/api/macrid-userend`. The public booking routes (`/book/...`) sit one level up, at `/api`, with no auth.

### CRM

**Lists**
- `GET /lists` returns `{lists:[{id,name,description,contacts_count}]}`.
- `POST /lists` and `PUT /lists/{id}` take `{name, description}`. Delete with `DELETE /lists/{id}`.
- Bulk delete: `POST /lists/bulk-delete {ids:[…]}` (a plain array of ids).
- **`DELETE /lists/{id}` has been seen to fail** with `{success: false, message: "Failed to delete list"}` and a `…\Controller` trace (2026-09-18, list 169). Macrid makes the identical call, so it's the backend, not the route. `deleteList` retries through `bulk-delete` with the one id — a different controller method — and reports the first error if that fails too.

**Leads**
- `GET /leads?page&per_page&list&status&leadsource&country` returns a paginator at `data`.
  - **`search` is ignored**, so Macrid fetches `per_page=1000` and filters in the browser.
- Fields returned: `id, first_name, last_name, email, phone, website, address, city, country, lead_status, score, track_code, list_id`.
- Create one: `POST /leads {list_id, name, email, website, phone, city, lead_status}` (sends `name`, not `first_name`).
- Update: `PUT /leads/{id}` (same body without `name`); moving to another list is `PUT {list_id}`.
- Import: `POST /multiple-leads {list_id, leads:[{email, first_name, phone, website, city, lead_status:"not_contacted"}]}`. Prospect Finder and the deliverability check also save leads this way.
- Bulk delete: `DELETE /bulk-delete-leads` with body `{ids:"1,2,3"}` (a comma-separated string).
- `lead_status` casing is mixed (`ACTIVE`, `CONTACTED`, `CLOSED`, `not_contacted`, `booked`), so normalise it before comparing.
- Export to an email platform: `POST /ar-export {service, data:[{name,email}]}`.

**Companies**
- `GET /companies?page` returns `{companies, teams}`. Macrid's code treats `companies` as both a plain array and a paginator, so `fetchCompanies` accepts either. Rows: `id, name, industry, type, email, domain, city, state, owner, owner_name, created_at`.
- `POST /companies` and `PUT /companies/{id}` take `{name, email, domain, owner, industry, type, status (PROSPECT|CLIENT|PARTNER), city, state, postal_code, num_employee, annual_revenue, time_zone, description, linkedin_company_page}`.
- Bulk delete: `DELETE /bulk-delete-companies {ids:"1,2"}`.
- Companies are **not** linked by id to leads or deals.

**Deals**
- `GET /deals` returns `data.deals`.
- `POST /deals` and `PUT /deals/{id}` take `{name, owner, contact (lead id), company (free text), pipeline, industry, type, priority, stage, amount, item, close_date, source, next_action, next_action_date, note, status}`.
- Move stage: `POST /update-deal-stage {id, stage}`.
- **Stages are fixed in the frontend:** Prospecting, Qualification, Proposal, Negotiation, Closing Won, Closing Lost.
- `GET /deal-details/{id}` returns `{deal, dealcampaigns, tasks, teams, contacts, companies, mailAccounts}`.
- Email from a deal: `POST /deal-send-email {emailto, emailsubject, emailbody, dealId}` (uses Gmail).

**Tasks**
- `GET /tasks` returns `{tasks:[{id,name,type,priority,deal_id,start_date,end_date,status,note}]}`.
- **Write names differ from read names:** `POST /tasks` and `PUT /tasks/{id}` take `{dealId, taskname, taskstart_date, taskend_date, tasktype, taskpriority, tasknote, status}`.
- Every task needs a deal.
- Allowed values:
  - type: Task, Email, Meeting, Call, Follow-up, Other
  - priority: Low, Medium, High, Urgent
  - status: Pending, In Progress, Completed, Cancelled

**Appointments** (Macrid code: `crm/appointment/_lib/`)
- `GET /appointments?when=all|upcoming&page`.
- `POST /appointments {title, start_at (ISO with offset), duration_minutes|end_at, timezone, attendee_name/email/phone, lead_id, deal_id, location, meeting_url, allow_overlap}`.
  - A clash returns 409 with `conflict`; resend with `allow_overlap:true` to book anyway.
- `POST /appointments/{id}/status {status: pending|confirmed|completed|cancelled|no_show, reason?}`.
- `GET /appointments/availability?date&duration_minutes`.
- Calendar sync: `POST /appointments/{id}/sync` and `POST /appointments/sync-all` (25 per call).
- Public booking: `GET /book/{track_code}/slots` and `POST /book/{track_code}`.
- **Backend bug:** the time offset on `start_at` is dropped, so appointments are stored an hour late (see `APPOINTMENTS-API-ISSUES.md`).

**Inbox** (Gmail only)
- `GET /emails` returns the messages grouped by mailbox, with `nextPageToken`.
- Send: `POST /emails/send {emailto, emailsubject, emailbody}`. Reply: `POST /emails/reply/{id}`.
- When Google needs re-authorising, get the link from `GET /google/auth-url`.

**Team**
- `GET /teams` → `{message: "Team fetched successfully", data: [row]}` (confirmed 2026-09-18). Row: `{id, user_id, name, username, email, role, status, created_at, updated_at}`, newest first. **No `status: true` field**, so `assertEnvelope` passes it through on the message/data shape alone.
  - `role` comes back `""` on every row and `status` is `0` on every row; neither is set by anything yet, so the clone shows "Member" rather than an empty cell.
- `POST /teams {name, username, email, role}`.
- Remove: `DELETE /teams/{id}`, bulk `POST /teams/bulk-delete {ids: [...]}`.
- `role` is accepted but not stored yet. There is no invite email.

### Funnels

- `GET /funnel-campaigns` returns rows at `data`: `id, slug, name, format, status (1 = published), created_at, custom_domain, temp_url, funnelcampaign_url`. The list has no view or click counts.
- **Public URL** comes from the backend: landing pages use `custom_domain`, falling back to `temp_url` (`*.macridsites.com`); other formats use `funnelcampaign_url`. Add `https://` when it's missing.
- `GET /funnel-campaign-events/{slug}/stats` returns flat fields: `views, clicks, unique_visitors, views_change, clicks_change, visitors_change, conversion_change, campaign_name`. CTR is computed in the browser.
- `GET /funnel-campaign-events?slug&per_page&page[&action=view|click][&from&to]` returns a paginator at `data`. Rows: `action, country, city, browser, os, device_type, referrer, created_at`.
- Publish: `POST /funnel-campaigns/publish {slug}` and `/unpublish {slug}`. Delete: `DELETE /funnel-campaigns/{id}`.

### Automations

- **Per-agent routes exist (probed 2026-10-20; `/automations` alone 404s):**
  - `GET /agents/{id}/automations` → `{status, automations: [row]}`. Row: `{id, agent_id, user_id, name, prompt, schedule_type, schedule, deliver_to, is_active, next_run_at, last_run_at, run_count, state, last_error, created_at, updated_at}`.
  - `POST` the same path: `name`, `prompt`, `schedule_type` required. `schedule_type` ∈ `daily | weekly | monthly | interval`; `deliver_to` ∈ `none | whatsapp | telegram`; `schedule` must be an object and **its keys aren't validated**. **POST ignores `is_active: false`** (the row comes back active), so creating one paused takes a follow-up `PUT`. It answers `{status, message: "<name> is scheduled.", automation, next_run}`. Seen: weekly `{hour: 9, day_of_week: 1}` (1 = Monday), daily `{hour: 7, minute: 30}`. Monthly and interval keys are unknown.
  - `PUT …/{id}` takes any of those and answers `{status, automation}` with `next_run_at` recalculated. **There's no pause route**: pause is `PUT {is_active: false}`.
  - `POST …/{id}/run` answers `{status, reply}` and posts the run into the agent's chat (the prompt as a user turn, then the reply). **It did not bump `run_count` or `last_run_at`.**
  - `DELETE …/{id}` → `{status, message: "Automation removed."}`. A missing id is a 404 `{status: false, message: "Not found."}` on PUT, DELETE and run.
  - **Hours are UTC**: "every Monday at 09:00" from a Lagos user was stored `{hour: 9}` with `next_run_at` 09:00Z. No user timezone field exists (`/user` has none).
- Scheduling otherwise exists only as a field on a send (email `schedule_datetime`, SMS `datetime`).

### Email outreach

**Senders (SMTP)**
- `GET /mail-accounts` (rows at `data`); `POST /mail-accounts` and `PUT /mail-accounts/{id}` take `{host, port (number), username, password, encryption_type (TLS|SSL|None), senderemail, sendername}`.
- **Delete is on a different path:** `DELETE /email-accounts/{id}`, bulk `POST /email-accounts/bulk-delete {ids}`.
- There is no verify or test-connection endpoint.

**Simple campaign**
- `POST /email-campaigns` (multipart) with `{subject, body (HTML), mailaccount_id, schedule_datetime ('' = now), list_id + lead_ids[] | recipients[] (emails)}`. Sends immediately or schedules.

**Editor campaign**
- Create: `POST /email-campaigns/store-create-from-template {email_html}` returns `{campaign:{slug}}`.
- Save: `POST /email-campaigns/update-template {slug, body}`.
- Send: `POST /email-campaigns/update-send-template {mailaccount_id, subject, slug, body, status:'4', recipientDetails: manually|existing, list, schedule_datetime}`.
- Test send: `POST /email-campaign/send-test-email-to-user` (note the singular `email-campaign`).

**Merge tags** (single braces): `{username} {fullname} {email} {company} {date} {unsubscribe}`.

**AI drafting**
- `POST /email-campaigns/generate-email-subject` or `/generate-email-body` with `{prompt_type, description, email_type}`.
- `email_type` is one of `cold_email|follow_up|welcome|promotional|newsletter|announcement|transactional`.

**Stats**
- `GET /email-campaigns` returns rows with `open_rate, click_rate, clicks, unsubscribers, status (sent|pending|scheduled|draft|failed)`.
- There are no endpoints for sequences, follow-ups or reply tracking.
- **There are no `/analytics/*` endpoints.** Macrid's analytics pages compute everything in the browser from `/email-campaigns`, `/sms-campaigns` + `/sms-logs`, and the WhatsApp campaigns list (its WhatsApp analytics page is empty).

**Deliverability check**
- `POST /verify-emails {emails:[…]}` (batches of 10) returns `{results:[{email, status: valid|invalid|unknown, risk, tags}]}`.
- It is **not** part of the send flow, so an agent should run it before sending.

### SMS (Twilio, user's own credentials)

**Senders**
- `GET /sms-senders` (rows `{id, sid, sender, status ("1" = active), messages_count}`); `POST /sms-senders {sid, auth_token, sender}`; `DELETE /sms-senders/{id}`.
- **Bug:** `PUT` sends camelCase `authToken`, which doesn't match the create call.
- Without a sender of your own, SMS still goes out on Macrid's system sender (`smssender_id: 1`).

**Send**
- `POST /send-sms {message (≤1000), contacts:[+E.164 numbers], type, smssender_id (1 = system sender), sender_name (≤11), datetime (null = now)}`.
- There is no `list_id`: Macrid loads `/leads?list=` and sends the phone numbers.
- There are no merge tags.

**Templates, history, balance**
- Templates: `GET /sms-templates`; `POST /sms-templates {name, message, type}` (the templates screen in Macrid's UI is broken).
- History:
  - `GET /sms-campaigns`
  - `GET /sms-logs`
  - `GET /sms-logs/sms-campaign-id?smscampaign_id=` returns `{to, status: delivered|pending|failed, error_message, cost, datetime}` (an array, or at `logs`/`data`)
  - `GET /sms-logs` rows carry `smscampaign_id`, which the analytics use to match logs to campaigns.
- Balance: `GET /sms-balance` (may not exist).

### WhatsApp outreach

- **Connect:** Meta embedded signup, then `POST /whatsapp/fetch-phones {access_token}`, then `POST /whatsapp/connect {waba_id, phone_number_id, phone_number, display_name, access_token}`.
  - **No endpoint reports whether WhatsApp Business is connected.** Macrid only checks `localStorage.macrid_wa_connection`, so the clone treats it as unknown.
- **Broadcasts:** Macrid lists them at `GET "/whatsapp.campaigns"` (with a dot, params `from`/`to`); the detail route is `GET /whatsapp/campaigns/{id}`. The clone tries the dot path first, then the slash on a 404.
  - Row fields have had two names each: `total_recipients|recipients, sent_count|successful, delivered_count, read_count|read, replied_count|replied, failed_count|failed, scheduled_at|started_at`.
- **Templates:** `GET /whatsapp/templates` (use only `APPROVED` ones).
- **Send:**
  - `POST /whatsapp/send-bulk {mode: text|template, content, leads:[{id, name, phone, vars}]}` returns `{sent, failed, errors}`; `{{name}}` and `{{business}}` work in `content`.
  - `POST /whatsapp/send {lead_id, to_phone, to_name, mode, message}`.
- **Not built:** the 24-hour messaging window, scheduling and a team inbox have no backend.

## Macrid bugs not to repeat

- Clear the agents store on logout; Macrid can show the previous user's agents.
- Confirm before deleting.
- Keep attached images when creating an agent fails.
- Remove the appended "Attached images…" block from user messages when showing history.
- Render agent replies as markdown; Macrid shows plain text.
- Await clipboard writes and handle failures before showing "Copied".
