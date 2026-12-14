# SKOOL PARENT APP — MASTER PROMPT FOR ANTIGRAVITY
Version 1.0 · Written 22 Nov 2026 · Figma file key `ZYJIbl71PltO5dJ2lAwc8O` · Section 1 root node `135:672`

---

## 0. HOW THE OWNER USES THIS FILE (plain language — the agent can skip this box)

1. Put this file in the project folder as `docs/MASTER_PROMPT.md`.
2. Your first message to Antigravity: **"Read docs/MASTER_PROMPT.md completely. Read Part A, then do Stage 1 only. Stop at the end of Stage 1 and show me the checklist."**
3. When you are happy with a stage, say: **"Approved. Do Stage N."** Do the stages in order (1 → 10). Never skip.
4. If the agent asks you a question, answer it in your own words. If it says something is in the "OWNER-UNCONFIRMED" list (section A9), that means I (Claude) had to choose a sensible default because the design and your answers were silent — tell the agent to keep the default or change it.
5. Figma and Supabase are already connected to Antigravity, so nothing else needs to be connected.
6. This file is long on purpose. If Antigravity says it is too big for one go, say: **"Read Part A, Stage N, and only the appendices that Stage N mentions."** Stage N always names the appendices it needs (C1 rules, C2 catalogue, C3 dataset, C4 fixtures, C5 dates, C6 text, C7 integrations).

---

## 1. WHAT THIS DOCUMENT IS (for the agent)

You are building **Skool**, a mobile-only parent web app, from an existing Figma design and a Supabase backend. This document is the complete brief. It has:

- **Part A — Global brief** (applies to every stage): rules, tokens, owner decisions, frame index, what not to build.
- **Part B — Ten stages** (execute one at a time, in order).
- **Part C — Appendices**: business-rule pseudo-code, text/format tables, dataset tables.

### Operating rules (obey in every stage)

1. **One stage at a time.** At the end of each stage run its "Stage checklist", report the results in the format in A11, then **stop and wait** for the owner's approval.
2. **Inspect before you create.** Never assume the repository or the Supabase project is empty. Inventory first (Stage 1). Reuse what exists. Never overwrite existing user data, tables, policies or functions.
3. **Figma is the visual source of truth; this document's "Owner decisions" (A7) override Figma where they say so.** Where both are silent, do not invent: use the default in A9 and list it in your stage report. If neither exists, stop and ask the owner in plain, non-technical language.
4. **Never hard-code event data in React.** Every event, date marker, card, alert and acknowledgement comes from Supabase.
5. **Never put the Supabase service-role key, any password, or any secret in frontend code or in git.** Secrets live only in Edge Function secrets or `.env.local` (git-ignored). Provide `.env.example` with names only.
6. **Do not redesign.** No new screens, features, colours, icons or copy beyond what this document lists. The only visual additions allowed are the ones named in A7 (eye icon, three status labels, popups' dim layer, logout dialog, error text).
7. **Pixel fidelity:** the numbers in this document are hints copied from Figma. If the Figma MCP output differs, **the Figma MCP output wins** — note the difference in your stage report.
8. **Quality bar:** TypeScript `strict`, no `any`, ESLint clean, no console errors, no horizontal overflow at 360–402 px, 60 fps interactions (animate only `transform` and `opacity` unless stated).

---

# PART A — GLOBAL BRIEF

## A1. Product in one paragraph

Skool lets the two parents of one Grade 3 student at **William Hamilton Merritt Public School** (114 Linwell Rd, St. Catharines, ON L2N 6N8) follow school, classroom and occasion updates for the **2026–2027** academic year (Sept 1, 2026 – June 30, 2027). Both parents have their own login. They see the **same** updates; every acknowledgement, participation answer, checklist tick, payment confirmation and completion is recorded per parent. Updates come from the database (seeded demo data for now; a school dashboard will populate it later and is **out of scope**). It is a prototype: no real payments, no real school integrations.

## A2. Source-of-truth order

1. **A7 Owner decisions** (highest).
2. **The Figma file**, including the *developer-handoff annotations* attached to frames (they are returned by `get_design_context` in the attribute `data-developer-handoff-annotations`; numbered guides such as `01`, `04`, `17.E`, `23`). They contain binding behaviour rules.
3. The technical specifications in this document.
4. Nothing else. Do not invent.

## A3. Tool usage

### Figma MCP (file key `ZYJIbl71PltO5dJ2lAwc8O`)
- Before the first `get_design_context` call, load the **figma-design-to-code** skill (fallback resource `skill://figma/figma-design-to-code/SKILL.md`) and call `create_session` for the file.
- For **every** frame in A8 call `get_design_context`, `get_screenshot` and read the annotations. Also walk nested components/variants with `get_metadata`. Do not rely on screenshots alone.
- The generated code is React + Tailwind **reference only**. **Do not install Tailwind.** Convert to CSS Modules + CSS variables.
- Asset URLs returned by Figma expire in 7 days. **Download every icon/image with `curl -L` into `src/assets/`** (SVG for icons) and reference the local files. Never use Figma URLs at runtime. Name icons semantically (`icon-location.svg`, `icon-clock.svg`, …).
- Figma lays screens out with absolute positions. Translate to normal flex/grid/sticky layout that reproduces the same visual result at 402 px width.

### Supabase MCP
- Inspect first: `list_tables`, `list_migrations`, `list_extensions`, `list_edge_functions`, `get_advisors` (security + performance), storage buckets, auth settings.
- All schema changes via `apply_migration` **and** saved as numbered files in `supabase/migrations/`. Seed data via files in `supabase/seed/`. Edge Functions saved in `supabase/functions/` and deployed with `deploy_edge_function`.
- After every migration run `get_advisors` (security) and fix findings (RLS missing, mutable search_path, etc.).
- Generate TypeScript types with `generate_typescript_types` into `src/types/database.ts`.

## A4. Technology and project structure

- **React 18 + TypeScript (strict) + Vite.**
- Allowed dependencies (keep the list this short): `react-router-dom`, `@supabase/supabase-js`, `@tanstack/react-query`, `framer-motion`, `date-fns`, `@fontsource/public-sans`, `@fontsource/unbounded`; dev: `vitest`, `@testing-library/react`, `@playwright/test`, `eslint`, `typescript`. Anything else needs the owner's permission.
- Styling: **CSS Modules + CSS custom properties** (`src/styles/tokens.css`). No UI kits, no Tailwind, no icon libraries (use the downloaded Figma SVGs; two missing icons are listed in A7 OD-03).
- Suggested structure (adapt to the existing repo if one exists):

```
src/
  app/            AppShell, routes, providers, TabKeepAlive, DetailLayer
  components/     AppHeader, BottomBar, BottomNavigation, EventCard, EventStatus,
                  EventProgress, CategoryBadge, Dialog, Toast, TodayButton, …
  features/
    auth/         LoginScreen, useSession, parent-login client
    calendar/     CalendarScreen, MonthGrid, WeekStrip, CalendarLegend, useCalendarSync
    updates/      UpdatesScreen, SearchBar, UpdateFilters, UpdatesList, PaginationHint
    event-details/ EventDetailsScreen (+ Payment/Task/Expired layouts), AcknowledgementAction,
                  AcknowledgementNotice, AcknowledgementDetails, ParticipationResponses,
                  TodoList, PaymentAction, ProgressStepper, CompletionPanel
    alerts/       SchoolClosureAlert (Expanded/Compact), useActiveAlert
    more/         MoreScreen, LogoutDialog
  lib/            supabase.ts, time.ts, format.ts, motion.ts, gestures.ts
  styles/         tokens.css, global.css, fonts.css
  assets/         icons/, images/
supabase/
  migrations/  seed/  functions/  tests/
docs/
```

## A5. Application shell, viewport and Android Chrome behaviour

- Mobile-only web app opened by URL in **Chrome on Android**.
- App shell: `max-width: 402px`, centred horizontally, full height. **Everything outside the shell is pure black `#000000`** (set on `html`/`body`). On screens narrower than 402 px the shell uses 100 % of the width with **no horizontal overflow**.
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">`.
- Use `100dvh` (with a `100vh` fallback) so the Android address bar showing/hiding never breaks layout. Respect `env(safe-area-inset-*)` (top for the header, bottom for the BottomBar).
- Global CSS: `-webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; touch-action: manipulation;` (kills double-tap zoom), `overscroll-behavior: none` on `html/body`, and **`overscroll-behavior-y: contain` on every scroll container** — mandatory because Chrome's pull-to-refresh would otherwise fight the swipe-down gestures on the calendar.
- No text selection on UI chrome (`user-select: none` on buttons, headers, tabs); allow it on event body text.
- Honour `prefers-reduced-motion` (see Stage 9).
- Fixed/sticky layers, in z-order: scroll content (1) → Blank Spot gradient (20) → sticky calendar/search layers (30) → AppHeader (40) → Compact alert (45) → fixed Progress/Completion card on detail screens (46) → BottomBar (50) → dim layer (60) → dialogs/popups (70).
- The Figma `System / HomeIndicator` (black 134×5 pill) is an iOS design placeholder: **do not render it.** Keep only the BottomBar's own spacing (+ safe-area inset).

## A6. Design tokens (create in `tokens.css`; verify against Figma variables via MCP)

**Colours**
| Token | Value | Use |
|---|---|---|
| `--bg` | `#E5E5E5` | all screen backgrounds |
| `--surface` | `#FFFFFF` | cards, panels, header |
| `--primary` | `#05354D` | brand, headings, buttons, selected states |
| `--text` | `#191C1B` | primary text |
| `--muted` | `#72787D` | secondary text |
| `--text-2` | `#42474D` | legend labels, inactive filter label |
| `--border` | `#E5E5E5` | field borders |
| `--border-2` | `#D9D9D9` | search border, inactive chip bg, toggle track |
| `--chip` | `#F3F4F2` | metadata chips, selected-day cell |
| `--green` | `#27845B` | completed / paid / confirmed |
| `--green-tint` | `#D4E6DE` | payment-required pill bg |
| `--red` | `#C94C4C` | expired, closure, errors |
| `--red-tint` | `#F8C4C4` | alert background |
| `--red-wash` | `rgba(201,76,76,0.10)` | conflict notice bg |
| `--facility-text` | `#FCF4F4` | text on red "Facility Closed" tag |
| `--cat-school` | **`#1B6775` everywhere** — legend swatch, calendar dots, `EventCategoryBadge` border + text, header badge on detail screens (owner decision OD-20; Figma's `#498591` is **not used**) | School |
| `--cat-inclass` | `#719B50` | In-Class |
| `--cat-occasion` | `#B71ABA` | Occasion |
| `--track` | `#829AA6` at 50 % | progress track |
| `--today-ring` | `#244C65` | today highlight ring |
| `--nav-active-bg` | `rgba(5,53,77,0.10)` | active tab pill |

**Typography** — `Public Sans` (400, 500, 600, 700) and `Unbounded` 400 (wordmark only). Wordmark "skool" in the header: Unbounded 400, 32 px, `#05354D`, capitalised. Month heading: 600, 20/28, letter-spacing −0.55 px. Card title: 600 16/20. Date heading: 600 14/22 `#72787D`. Body/metadata: 400 12/18 and 14/1.5. Badge: 700 10/13 uppercase. Chip: 600/400 13. Status label: 500 10/18. Progress value: 700 12/18.

**Shape/Shadow** — cards `border-radius:16px; box-shadow:1px 1px 3px rgba(0,0,0,.10)`. Calendar panel radius 12. Buttons radius 8. Pills 9999. Header shadow `0 2px 5px rgba(5,53,77,.10)`. BottomBar shadow `0 -2px 2px rgba(0,0,0,.15)`. BottomNavigation pill shadow `0 2px 4px rgba(5,53,77,.10)`. Primary button shadow `2px 2px 2px rgba(5,53,77,.35)`.

**Spacing** — screen side padding 16 px; card width 370 px inside the 402 px shell; AppHeader height 64 px; card inner padding 16; section gap 12–20 (read exact values per frame from MCP).

## A7. OWNER DECISIONS (final — these override Figma and every earlier spec)

**OD-01 Date and time zone.** "Today" is the **real current date on the device**, in the **device's time zone, always** (use `Intl.DateTimeFormat().resolvedOptions().timeZone`). Never hard-code Nov 16, 2026 — that date appears in Figma only as a design demonstration. Re-evaluate "today" at local midnight and when the tab becomes visible again. Event times are *wall-clock* times (stored as date + time without a zone) and are displayed exactly as stored. The server never guesses a zone: every RPC that needs "now" receives the device's IANA zone (`p_tz`), validates it against `pg_timezone_names`, and computes `now() AT TIME ZONE p_tz`. (This overrides Figma guide 01 rule 5, which says to use the school's zone.)

**OD-02 Opening the app.** A fully closed-and-reopened app, a page reload, or a fresh login always lands on **CalendarScreen / MonthView with today selected**. (Overrides Figma guide 01 rule 13 "restore last main tab".) *Within* a running session, switching between the three tabs restores each tab's own state (view mode, selected date, filter, search text, scroll offset) — keep this state in memory only (not `localStorage`, not `sessionStorage`). The Supabase auth session itself persists normally so the parent stays logged in.

**OD-03 Login.** Screen `LoginScreen` (140:1593). Student ID **`1234`**. Two parents share the Student ID and are told apart by password: **`dad` → Blessing**, **`mom` → Vime**. Login button disabled until both fields are non-empty. Wrong combination → show the text **`Invalid Credentials`** (form-level error, see A9 U-09 for styling). The Figma hint text under the card (node `225:622`, reads the demo Student ID and passwords) stays exactly as designed — read its exact text via MCP. These are **demo credentials approved by the owner**; never reuse them in a real deployment and document that in `docs/`. **Only visual addition on this screen:** an **eye / eye-off icon button** inside the Password field, visible **only once at least one character has been typed**; tapping toggles show/hide. The icon is not in Figma — draw a simple 20 px stroke icon in `#72787D` matching Figma's icon style; the field's size, padding and layout must not change.

**OD-04 Logout.** On `MoreScreen`, the **LOGOUT** text button (140:1592) opens a confirmation dialog (not in Figma, approved copy): title **`Log out?`**, body **`Are you sure you want to log out?`**, buttons **`Cancel`** (text button, `#05354D`) and **`Log out`** (filled `#05354D`, white label, radius 8). Cancel or outside tap → close, stay on More. Log out → sign out, clear all cached data, go to `LoginScreen`. Dialog uses the standard dim layer (OD-06).

**OD-05 Acknowledgement and shared state.** Every update needs **both** parents' acknowledgement. Acknowledging is an explicit tap on `AcknowledgementAction`, immediate (no confirm dialog), **irrevocable**, per parent. Opening an update never counts. Late acknowledgement (after expiry) is allowed and is the only action allowed on an expired update. Both parents see identical update records; only acknowledgements, participation answers, checklist ticks, payment confirmation, completion and alert acknowledgements are per-parent facts.

**OD-06 Popups and dim layer.** Every popup/dialog (SchoolClosureAlert Expanded, AcknowledgementDetails, Logout dialog) sits on a **40 % black dim** (`rgba(0,0,0,.4)`). Alert Expanded can be closed **only** by its "I Acknowledge" button (outside tap and Android Back are ignored — trap Back with a history guard). AcknowledgementDetails and the Logout dialog close on outside tap, on the close icon / Cancel, and on Android Back.

**OD-07 Participation (Yes/No) rules.** Each parent answers for themselves; the other parent's answer is read-only. A parent can change their own answer **at any time until the update expires or payment is confirmed**; after payment both answers are locked. "Participation done" means **both parents answered and the answers are identical.** If they differ, show Figma's red `ResponseConflictNotice` (title "Decisions Differ" + its paragraph, exact Figma text with the real deadline date). **At expiry** a differing or incomplete pair resolves to **Not Interested**; on the Expired layout show the exact line **`Conflict in decisions – Marked as not interested`** (placement in U-08). If both answered the same and both said Not Interested → the event is agreed Not Interested: payment and to-dos are **waived** (not required) and the update can be completed once both acknowledged.

**OD-08 Order and gating of actions.** After *I* acknowledge, **To-Do and Participation open together** (before my acknowledgement they show but are inert — U-03). **Payment comes last:** `PaymentAction` unlocks only when (a) both parents acknowledged, (b) both answered **Yes**, and (c) every required to-do is checked. Payment is a *confirmation* (no processor): "Pay now" → instantly **Paid**, either parent can do it once, it is irreversible and shared; it locks both participation answers and the checklist. The final **Mark as complete** toggle appears only when everything applicable is done (both acknowledged, participation agreed, to-dos done, payment paid). **Either** parent can complete; it is final, shared, and locks the checklist. Acknowledgement-only events also need the manual completion toggle. Possible paths (all valid): Ack → To-Do → Participation → Payment → Complete; Ack → To-Do → Payment → Complete; Ack → To-Do → Participation → Complete; Ack → To-Do → Complete; Ack → Participation → Payment → Complete; Ack → Participation → Complete; Ack → Payment → Complete; Ack → Complete.

**OD-09 Checklist (To-Do) rules.** Either parent can tick any item; ticks are shared. Each tick records who did it. A parent can untick **only their own** tick, and only before payment/completion/expiry. Right-hand label per item: **`(You)`** if I ticked it, **`Blessing`** or **`Vime`** (the other parent's first name, no surname) if they ticked it, nothing if unticked. This is "ticked by", not an assignee — **never add an assignee field.**

**OD-10 Progress percentage and status label** (this is the owner's formula; full pseudo-code in Appendix C1): percentage = **steps done ÷ steps needed × 100**. Steps needed = 2 acknowledgements + (1 if the update has applicable to-dos) + (1 if it asks a participation question) + (1 if applicable payment) + **1 for "Mark as complete"**. The to-do list counts as **one** step, the participation question as **one** step. The bar reaches **100 % only after Mark as complete is pressed.** Waived items (agreed Not Interested) are removed from the total. **Expired updates** count **only the two acknowledgements** (0 %, 50 %, 100 %), all in red. The `EventStatus` label sits exactly on top of the fill's end. **Approved label set** — Figma's four plus three owner-approved additions:

| Situation (first match wins) | Label | Look |
|---|---|---|
| Completed | `Completed` | green |
| Expired (not completed) | `Missed Deadline` *(new)* | red |
| Either parent has not acknowledged | `Pending Acknowledgement` | navy |
| Applicable to-dos not all ticked | `Pending Task` | navy |
| Participation not yet agreed (unanswered or different) | `Pending Response` *(new)* | navy |
| Applicable payment not paid | `Pending Payment` *(new)* | navy |
| Everything done, not yet completed | `Pending Completion` | navy |

**OD-11 Detail-screen progress strip (`ProgressStepper`).** It appears (slides in from the bottom, then stays pinned above the BottomBar **forever**, even after expiry) **as soon as *I* acknowledge** and is hidden before that. It is display-only and has **no To-Do step** (even though Figma's Task frame still shows one — the owner dropped it). Variants: **no payment** → "Acknowledge → Complete" (`228:710`, inside `CompletionPanel` `80:1474`); **with payment** → "Acknowledge → Payment → Complete" (`86:58`; `74:1366` is an identical duplicate); **expired** → "Expired → Acknowledge" (`80:1503`). `ProgressStepper / Task` (`74:1351`) is **not used**. When everything required is done (and the update is not expired) the `CompletionControl` row ("Mark as complete" + toggle) and `CompletionPanel / Divider` **slide up** into the top of that card. After completion the label becomes **`Completed`** in `#27845B`, and the toggle follows `StatusControls` (162:127).

**OD-12 The 15-day access limit (owner's own rule — overrides Figma guide 01 rule 2).** Per logged-in parent:
- `today` = device-local date. An update is *past* if its event date is before `today`.
- **Gate is active** if there exists at least one **past** update that **this parent has not acknowledged**.
- `anchor` = the **event date of the most recent update this parent has acknowledged** (the latest event date among their acknowledgements). If this parent has never acknowledged anything, `anchor` = the first school day, **2026-09-08**.
- When the gate is active, this parent may see **only updates whose event date ≤ anchor + 15 days.** Everything after that is invisible everywhere (Calendar and Updates, lists, dots, counts, filters, search). Example: last acknowledged event Oct 20 → visible up to Nov 4.
- Limits are **personal** (each parent has their own).
- When the gate is active, the list ends with `UpdatesList / PaginationHint` (105:1869): **`Acknowledge the oldest updates to see more`** (the words *oldest updates* underlined). Tapping it scrolls to the **oldest past update this parent has not acknowledged** (and highlights its card briefly).
- As soon as no past update is unacknowledged, the gate switches off, the hint disappears, and the **whole academic year** is visible with no cap.
- The rule applies on **all screens** that show updates. Details of behaviour on the calendar: Stage 5/6 and U-13.
- Do **not** implement any "10-day" or "15 upcoming events" version.

**OD-13 Emergency / school-closure alert.** Component set `SchoolClosureAlert` (195:160). For this prototype the alert is a **normal demo record** with no "TEST" label. It is **dynamic and daily**: for every local day there is an active alert whose message always contains **that day's real date**. Heading `SCHOOL CLOSED`; subtitle varies by closure reason (`alert_label`): `Snow Day Alert` (snow), `Weather Closure Alert`, `Power Outage Alert`, `Facility Closure Alert`, `Emergency Closure Alert`. Demo (snow) message, exact: **`Due to heavy snowfall, William Hamilton Merritt Public School is closed today ({MMM d, yyyy}). Buses are cancelled.`** (e.g. "…closed today (Nov 22, 2026)…"). Each parent acknowledges **separately** (button `I Acknowledge`); this is unrelated to event acknowledgements. First open on a given local day → **Expanded popup in the centre of the screen** (dimmed backdrop). After "I Acknowledge" → **Compact bar** for the rest of that local day. **While an alert is active, every update dated that same local day is treated as already expired** (only acknowledgement possible); no separate "School closed" event card is created for it. Compact bar position: **directly below `AppHeader`** on all signed-in screens except event-detail screens, where it is pinned **at the very top, above the detail header**. Tapping Compact → Expanded again (only "I Acknowledge" closes it; no duplicate acknowledgement is stored). Not shown on `LoginScreen`.

**OD-14 Out-of-year days, closures and weekends.** Every calendar date has a row in the list: event cards, or `ClosureNotice / Message` (`Weekend - Facility Closed`) for a weekend with no events, or `EmptyState / Message` (`No Events`). Dates outside Sept 1, 2026 – Jun 30, 2027, and any weekday the board calendar does not explain, show `No Events` unless a general holiday/occasion falls on it. School closure days (PD days, statutory holidays, winter break, March break) are real **event cards** with the red `EventCard / Availability` tag **`Facility Closed`**. Label PD days **"Professional Development Day"** (the board's own wording). Sept 1 and Sept 4, 2026 are non-school days of unknown type → `No Events`.

**OD-15 People and content.** Parents are shown **by first name only**: `Blessing` (dad) and `Vime` (mom); the logged-in parent is shown as `Blessing (You)` / `Vime (You)` where Figma shows "(You)". Student: Grade 3, no name is displayed anywhere. Authors (`Author / Header`): **grey circle with initials** (no photos), generic placeholder names ("Ms. Carter", "Mr. Ahmed", "Ms. Lopez", "Office Administrator"…) and generic roles ("School Principal", "Grade 3 Teacher", "Vice-Principal", "Office Administrator", "Physical Education Teacher", "Librarian"…). No real staff names. Demo records carry `is_demo = true` in the database but **no visible "demo" marking** in the UI (owner decision: it is a prototype). The README must say plainly that the activity data is fictional except board calendar dates and verified observance dates.

**OD-16 Calendar gestures (overrides Figma guides 02/03 where they differ).** Horizontal swipe on the calendar panel → previous/next **month** (Month view) or **week** (Week view). Scrolling **down** the event list (or dragging the calendar panel up) **collapses Month → Week**. **Week → Month happens only by pulling down `CalendarLegend / Surface`** (the small handle, node 91:677). Scrolling the list back to the top does **not** re-expand the calendar. Tapping a date scrolls the list to that date; scrolling the list changes the selected date (the date heading at the top of the list is the selected date); both always stay in sync. `Today Button` appears in `CalendarHeader` whenever the selected date ≠ today; tapping it returns calendar and list to today.

**OD-17 Dropped from scope.** The Month/Week view buttons (`CalendarViewOption`, mentioned only in a Figma annotation — the owner does not want them; Month ↔ Week is by gesture only), hide-event / `Show Hidden` (105:1932), update versioning, cancelled updates, simultaneous alerts, the four "Coming Soon" tiles on More (render inert), the paper-plane icon in the header (render inert), any loading / offline / initial-load-failure screens (Figma marks them as pending design — do not invent), real payments, real school or weather integrations.

**OD-18 Animation.** The owner wants every transition "smooth and buttery" with rich micro-animations. This overrides Figma's "do not invent animation durations". Use exactly the motion system in Stage 9.

**OD-19 Observance dates.** Only use dates verified in Appendix C5 or verified by you from an official/reliable source during Stage 3. Moon-sighting dates (Ramadan, Eid) are **expected** dates and must say so in the description. Do not invent board dates; leave them out.

**OD-20 Consistency across all screens (owner).** (a) **The School colour is `#1B6775` everywhere** — calendar dots, legend swatch, `EventCategoryBadge` (border and text), the badge in the detail header and any other School accent. `#498591` (used by Figma for the School badge and the Week-frame dot) is **replaced**. In-Class stays `#719B50`, Occasion `#B71ABA`. (b) **One component, one look.** Any element that appears on more than one screen — header, bottom bar, category badge, status tag and progress bar, dots, buttons, dividers, popups, fonts, shadows — is built **once** as a shared component and renders identically everywhere. If Figma draws the same element slightly differently in two frames, use the version of the more complete frame, apply it everywhere, and list the difference in the stage report (with both node IDs) so the owner can rule on it.

---

## A8. FIGMA FRAME INDEX (inspect every one, recursively)

Section 1 root: **`135:672`**. Inspect all descendants, every variant, every annotation. The list below is the minimum (names are exact Figma names).

| Area | Frame / component | Node |
|---|---|---|
| Screens | `LoginScreen` | 140:1593 |
| | `CalendarScreen / MonthView` | 44:2566 |
| | `CalendarScreen / WeekView` | 49:2866 |
| | `UpdatesScreen` | 49:3469 |
| | `EventDetailsScreen / Payment` ("Payment Details") | 65:189 |
| | `EventDetailsScreen / Task` ("Task Details") | 86:119 |
| | `EventDetailsScreen / Expired` ("Expired Details") | 65:732 |
| | `MoreScreen` ("More") | 140:1267 |
| | `Bottom Navigation` | 123:494 |
| | `Status Controls` (`StatusControls`) | 162:127 |
| | `School Closure Alert` (`SchoolClosureAlert`) | 195:160 (Expanded 195:159, Compact 195:158) |
| Login | `LoginForm` / Greeting / `StudentIdField` / `PasswordField` / `LoginButton` | 140:1641 / 140:1643 / 140:1642 / 140:1661 / 140:1667 |
| | Login hint text (named oddly "PasswordField / Label") | 225:622 |
| Header/nav | `AppHeader` (BrandRow, Brand/Wordmark, LeadingIcon, TrailingIcon) | 94:1826 (91:654, 99:1843, 102:1862) |
| | `BottomBar` / `BottomNavigation` / tabs | 113:2524 / 123:522 |
| | `NavigationTab / CalendarActive`, `/ UpdatesActive`, `NavigationIcon / CalendarInactive`, `/ UpdatesInactive`, `/ MoreInactive` | inside 123:494 |
| | `Blank Spot` (gradient fade, several sizes) | 226:631 · 226:634 · 226:635 · 226:636 |
| Calendar | `CalendarHeader` / `MonthHeading` / `MonthHeading / Label` | 44:2567 / 44:2568 |
| | `Today Button` | 226:648 |
| | `CalendarViewOption / Month`, `/ Week` — named in a Figma annotation but **not drawn and not wanted by the owner: do not build** (OD-17) | 44:2571 / 44:2574 |
| | `Calendar / Content`, `Calendar / Panel`, `Calendar / WeekdayHeaders`, `WeekdayHeader` | 44:2215 / 44:2216 / 44:2217 |
| | `Calendar / MonthGrid`, `Calendar / WeekStrip`, `WeekDayColumn` | 44:2232 / 49:3265 |
| | `CalendarDay` (+ `/ Date`, `/ Number`, `/ EventIndicators`, `EventIndicators / Dots`, `EventIndicator / Dot1`, `Dot2`, `/ Today`, `/ Highlight`, `/ Selected`) | 44:2291 (Today) · 44:2305 (Selected) |
| | `CalendarLegend`, `LegendItem` (`/ Swatch`, `/ Label`), `CalendarLegend / Surface` | 49:3173 · 91:662 · 91:677 |
| List | `UpdatesList / DateHeading` | 44:2391 |
| | `ClosureNotice / Message`, `EmptyState / Message`, `Search Result / No Event` (locate via MCP) | — |
| | `UpdatesList / PaginationHint` | 105:1869 |
| Updates | `Search Bar` / `Search` | 226:652 / 226:624 |
| | `UpdateFilters` / `UpdateFilters / Options` / filter chips (`All`, `Completed`, `IncludesPayment`, `PendingAcknowledgement`, `PendingTask`, `NotCompleted`, `MissedTheDeadline`) | 49:3670 |
| | `FilterScrollIndicator` (`/ Track`, `/ Thumb`) | 49:3673 |
| EventCard | `EventCard` (+ Content, Header, Title, `EventCategoryBadge`, Details, Metadata, `EventMetadata / Location`, `/ Time`, `/ Payment`, `EventCard / Deadline`, Divider, Footer) | 49:2653 |
| | `EventStatus` (+ LabelGroup, Label, Icon), `EventProgress` (+ Bar, Track, Fill, Value) | 49:3771 · 49:3772 · 49:3776 |
| | `EventCard / Expired` | 59:27 |
| | `EventCard / Availability` (`AvailabilityLabel`, "Facility Closed") | inside Updates frame |
| Details | `EventHeader` (back icon, title, badge) | 105:2034 |
| | `EventDetails / Content`, `Author / Header` (Avatar, Name, Role), `EventDetails / Body`, `EventDetails / Metadata` | 74:1224 · 90:282 · 74:1230 · 90:358 |
| | `DeadlineNotice` (and `DeadlineNotice missed`) | 74:1248 / 90:414 |
| | `AcknowledgementAction` (button) | 65:1028 · 90:434 · 90:491 |
| | `AcknowledgementNotice / Waiting` (none) · `/ Waiting for 1` · `/ Confirmed` | 74:1186 · 65:1037 · 226:656 |
| | `AcknowledgementDetails` popup | 65:1061 |
| | `ParticipationResponses`, `ResponseOptions` (`/ Yes`, `/ No`), `ResponseConflictNotice` | 74:1328 · 74:1273 · 74:1347 |
| | `TodoList`, `TodoItem`, `TodoItem/you`, `TodoList / VisibilityHint` | 90:501 · 90:580 |
| | `PaymentAction`, `PaymentAction / Paid`, `Payment/ Confirmed` text ("Vime paid $2.50") | 80:1447 · 80:1463 · 228:669 |
| | `ProgressStepper` variants (Payment, Acknowledgement, Task, Expired), short stepper | 86:58 · 74:1366 · 74:1351 · 80:1503 · 228:710 |
| | `CompletionPanel`, `CompletionControl`, `CompletionPanel / Divider` | 80:1474 · 90:596 |
| More | `MenuGrid` rows, `MenuTile / Placeholder`, `LogoutButton` | 140:1566 · 140:1577 · 140:1592 |
| Alert | `DetailsLink` ("See Details"), `AlertAcknowledgementAction` ("I Acknowledge") | 195:155 · inside 195:159 |
| System | `System / HomeIndicator` (do not render) | 113:2534 |
| Extras to inspect | `226:656`, `228:669`, `80:1474`, `74:1351`, `74:1366`, `80:1503`, `74:1273`, `65:1061`, `65:1037`, `74:1186` | — |

**Layer-name traps found in Figma** (use node IDs, not names, when two things share a name): `PasswordField / Label` is reused for the login hint text; `LogoutButton / Label` is reused for the four "Coming Soon" tile labels; `Completed / Label` is reused inside the search bar; `ProgressStepper / Acknowledgement` is really the *payment* stepper.

## A9. OWNER-UNCONFIRMED DEFAULTS (Claude's best judgement where design and owner were silent)

Implement these as written, list each in your stage report when it first comes up, and let the owner approve or change it.

- **U-01 Today Button on UpdatesScreen.** The Updates frame has no Today Button node although the annotation requires one. Reuse the Calendar's `Today Button` component (226:648 style: pill with the label "Today"). Place it **floating, right-aligned, 12 px above the BottomBar**; it fades/scales in when today's date heading is outside the viewport; tap → smooth-scroll to today's heading. Hidden if today is outside the accessible range.
- **U-02 `Search Result / No Event`.** Locate it in Figma with MCP. If it truly does not exist, render the text **`No results found`** centred, `Regular 14 #72787D`, in the middle of the list area.
- **U-03 Before I acknowledge.** To-Do, Participation and Payment render as designed but **inert** (`pointer-events: none`, `opacity: .6`). A tap on them plays a tiny horizontal shake on the `AcknowledgementAction` button (draws the eye to the required step). No extra copy.
- **U-04 Notice copy when the other parent has acknowledged but I have not:** `Waiting for your acknowledgment.` + underlined `See Details` (same styles as Figma's "Waiting for 1" notice). Other variants use Figma's exact texts: none acknowledged → `Waiting for both parent’s acknowledgment.` (no link); I acknowledged, other did not → `Waiting for the other parent’s acknowledgment.` + `See Details`; both → green `Both parents have acknowledged this update.` + `See Details`.
- **U-05 Participation rows.** Mine, unanswered: toggle shows Yes/No with neither selected. Other parent, unanswered: muted label `Pending` with the small clock icon (same style as AcknowledgementDetails' "Pending"). The grey line `Logged MMM d, h:mm a` shows only for a parent who has answered.
- **U-06 Agreed Not Interested.** To-Do and Payment are waived; the payment stepper's "Payment" step is shown **muted** (`opacity .4`, connector grey) and never turns green.
- **U-07 After payment.** `PaymentAction` is replaced by a centred green (`#27845B`) 13 px text line as in node 228:669: **`{Name} paid ${amount}`**, e.g. `Vime paid $2.50`; when I paid, `You paid $2.50`.
- **U-08 Conflict line on the Expired layout.** Where the final outcome was a conflict or an incomplete answer pair, show **`Conflict in decisions – Marked as not interested`** as a centred `Regular 13 #72787D` line (the `TodoList / VisibilityHint` style) directly above the AcknowledgementAction/notice block.
- **U-09 Error copy.** Failed saves roll back the optimistic change, play a small shake, and show a bottom toast (above the BottomBar, text `Regular 13`, `#C94C4C` on white card, auto-dismiss 3 s): **`Couldn’t save. Please try again.`** On Login the same wording is used for network failures; wrong credentials use `Invalid Credentials` (`Regular 12 #C94C4C`, centred under the fields, fields get a `1 px #C94C4C` border).
- **U-10 Deadline countdown pill copy.** `N days left` (2+), `1 day left`, `Due today`. The pill is red `#C94C4C`.
- **U-11 What a calendar swipe selects.** Swiping to the next/previous month moves the selected date by exactly one month (same day-of-month, clamped to the month's last day); in Week view by exactly 7 days. The list then scrolls to that date. If the target is beyond the 15-day cap, clamp to the last accessible date.
- **U-12 Navigation bounds.** CalendarScreen can show **Aug 1, 2026 – Jul 31, 2027** (the month before and after the academic year; out-of-year days show `No Events`). UpdatesScreen lists **only dates inside the academic year** (Sept 1 – Jun 30).
- **U-13 Gate on the calendar.** Dates after the cap: no dots, rendered with `opacity .35`, not selectable; tapping one scrolls the list to the `PaginationHint` without changing the selected date. If today is beyond the cap, the initial selection is the **cap date** and the Today Button stays hidden.
- **U-14 Collapse trigger.** Month → Week when the list has scrolled down by more than 24 px, or the user drags the calendar panel upward past 40 px. Collapse and expand animate the panel height with the grid cross-fading to the week strip (the week containing the selected date).
- **U-15 Filtered or searched list.** When the filter is not `All` or the search box has text, the list shows **only dates that have matching events** (no `No Events` / weekend rows). With `All` and no search, every date appears.
- **U-16 Alert message emphasis.** In the Expanded body, bold the phrase `is closed today ({date})` like Figma bolds "school will be CLOSED today."
- **U-17 Expired stepper.** The `Acknowledge` step turns green (`#27845B`, SemiBold, filled green dot) only when **both** parents have acknowledged; otherwise it stays as Figma draws it (grey).
- **U-18 Detail screen section order** (top → bottom): `EventDetails / Content` → `AcknowledgementAction` (only until I acknowledge) → `AcknowledgementNotice` → `TodoList` + `TodoList / VisibilityHint` → `ParticipationResponses` (+ `ResponseConflictNotice` when answers differ) → `PaymentAction` → (fixed card at the bottom). Add enough bottom padding so nothing hides behind the fixed card and BottomBar.
- **U-19 Formats.** `DateHeading` `EEEE, MMM d` ("Wednesday, Nov 18"). Month heading `MMM yyyy`. Card deadline `MMM d, yyyy`. Detail date chip `MMMM d`. Deadline notice `MMMM d, yyyy`; missed: `Due: MMMM d, yyyy`. Times `h:mm a – h:mm a` with an en dash and single spaces. Logged `MMM d, h:mm a`. AcknowledgementDetails timestamp `h:mm a, MMM d`. Currency `$2.50` (CAD, no code shown). Locale `en-CA`.
- **U-20 Lock rules.** After **Paid** or **Completed** the checklist is read-only. After **Paid** participation answers are read-only.
- **U-21 Weekend events.** A weekend date that has an occasion card shows the card(s) (no `Weekend - Facility Closed` row); a weekend with no events shows the notice.
- **U-22 Cap and "first open" for alerts at midnight.** If the device date rolls over while the app is open, fetch the new day's alert; unacknowledged → show Expanded immediately.

## A10. DO NOT BUILD / DO NOT INVENT

No new screens, no onboarding, no settings, no profile editing, no notifications, no messaging (paper-plane is inert), no real payment UI or SDK, no loading skeletons / spinners / offline banners / error pages (Figma lists them as pending design), no extra copy other than what is listed here, no emoji beyond the "👋" in the login greeting, no analytics, no admin dashboard, no student names on screen, no per-parent copies of updates, no assignee field, no "hide event", no update versions, no cancelled state, no light/dark theme switch, no localisation.

## A11. STAGE REPORT FORMAT (use at the end of every stage)

1. **What I built** (files/migrations/functions, 5–10 bullets).
2. **Checklist results** — every checklist line marked ✅ / ❌ with evidence (command output, test name, screenshot path).
3. **Differences from Figma** — each with node ID and reason.
4. **OWNER-UNCONFIRMED defaults used** — list the U-numbers.
5. **Questions for the owner** — plain language, one line each, with your recommended answer.
6. Then **stop**.


---

# PART B — THE TEN STAGES

> Reminder: finish one stage, produce the A11 report, stop. Wait for "Approved. Do Stage N."

---

## STAGE 1 — INSPECT, INVENTORY AND SET UP THE PROJECT

**Goal:** know exactly what exists in the repository, in Supabase and in Figma; create the project skeleton; change nothing destructive.

### 1.1 Repository inspection
Identify framework, package manager, dependencies, routing, existing components, styles, env handling, tests. If a compatible React + TypeScript + Vite implementation exists, **keep it** and extend it. If the repo is empty, scaffold: `npm create vite@latest skool -- --template react-ts`, then install only the dependencies listed in A4, set up ESLint (typescript-eslint, react-hooks), Vitest, Playwright, path alias `@/` → `src/`.

### 1.2 Supabase inspection (read-only)
List and record: schemas, tables (with columns, RLS on/off, policies), views, functions, triggers, extensions, migrations history, auth settings (email provider on/off, password minimum length, email confirmations), storage buckets, Edge Functions, Realtime publications. **Never assume the project is empty.** Write `docs/INVENTORY.md` with a two-column table: *Already exists (reuse)* / *Must be added*. Do not create duplicate tables, a second auth system, or a competing data model. Do not touch existing user data.

### 1.3 Figma inspection
Walk Section 1 (`135:672`) recursively with `get_metadata`, then `get_design_context` + `get_screenshot` for every frame in A8. Write `docs/FIGMA_INVENTORY.md` containing, per frame: node ID, exact name, all variants found, the **verbatim annotation text** (guide number + body), icons/images used, fonts and colours observed, and any mismatch with this document (e.g. annotation says six "Coming Soon" tiles but the frame shows four). Specifically:
- find `Search Result / No Event`, `ClosureNotice / Message`, `EmptyState / Message`, `EventCard / Availability`, any Today Button instances and any frame not listed in A8;
- confirm whether any credential/secret appears in Figma text (the login hint shows the *demo* Student ID/passwords — that is expected and owner-approved; any *other* secret must be treated as compromised, not used, and reported).

### 1.4 Project foundations
- `src/styles/tokens.css` from A6 (verify each value against Figma variables/styles via MCP and correct this document's numbers if Figma differs).
- `src/styles/fonts.css` importing `@fontsource/public-sans` weights 400/500/600/700 and `@fontsource/unbounded` 400 (self-hosted, no CDN).
- `src/styles/global.css` with all rules in A5 (black page background, 402 px shell, dvh, overscroll, tap highlight).
- `AppShell` (centred 402 px column, `min-height:100dvh`, background `var(--bg)`).
- **Icon export:** download every icon used on screens into `src/assets/icons/` as SVG with semantic names (header leading icon, paper-plane, location, clock, calendar, calendar-clock, ack check-badge, info-circle, back chevron, lock, thumbs-up, dollar, magnifier, nav calendar/updates/more in active+inactive, close-x, exclamation-circle, status caret, checkbox checked (mine) / checked (other) / empty, toggle thumb glyphs, status check). Create **two** extra SVGs not in Figma: `icon-eye.svg`, `icon-eye-off.svg` (20 px, stroke 1.5, `currentColor`).
- A dev-only route `/__kit` (only when `import.meta.env.DEV`) that renders each base component beside nothing else — used for visual comparison; it must not ship in production builds.
- `.env.example` containing only `VITE_SUPABASE_URL=` and `VITE_SUPABASE_ANON_KEY=` (plus comments naming the Edge Function secrets that live in Supabase, never in the repo).
- `.gitignore` covering `.env*` (except `.env.example`), `node_modules`, `dist`.

### Stage 1 checklist
- [ ] `docs/INVENTORY.md` and `docs/FIGMA_INVENTORY.md` exist and are complete.
- [ ] Nothing in Supabase was modified.
- [ ] `npm run dev` serves a blank shell: black outside the 402 px column at a 1280 px browser width; no horizontal scroll at 360 px.
- [ ] Fonts load locally (no network request to Google).
- [ ] All icons downloaded; no `figma.com/api/mcp/asset` URL anywhere in `src/`.
- [ ] `npm run lint`, `npm run typecheck`, `npm run test` pass (even if empty).

---

## STAGE 2 — DATABASE: SCHEMA, FUNCTIONS, SECURITY, REALTIME

**Goal:** a normalised Supabase schema where all business rules are enforced **server-side**, with Row Level Security everywhere. Work only through migrations (`supabase/migrations/NNNN_name.sql`). Reuse any existing equivalent table; add only what is missing. Wrap each migration so it can be re-applied safely (`create table if not exists`, guarded `do $$` blocks).

### 2.1 Tables (names are final; columns marked * are required)

**`schools`** — id*, name*, address, city, province, postal_code, country, timezone* (default `'America/Toronto'`; the school's *board* default, **not used for "today"**), created_at*, updated_at*.

**`academic_years`** — id*, school_id* → schools, label* (e.g. `2026-2027`, unique per school), start_date*, end_date*, is_current* (default false), status* (`draft|active|archived`), created_at, updated_at. Partial unique index: only one `is_current = true` per school.

**`students`** — id*, school_id*, student_identifier* (unique per school; **never readable by clients**), first_name, last_name, grade*, created_at, updated_at. No client policy at all (clients only get `grade` through `get_app_context`).

**`parent_profiles`** — id*, auth_user_id (nullable, unique → `auth.users`; filled on first successful login by the Edge Function), display_name* (`Blessing`/`Vime`), first_name*, last_name (nullable), role* (`Mom|Dad|Guardian`), created_at, updated_at.

**`student_parent_relationships`** — id*, student_id*, parent_id*, relationship*, is_active* (default true), created_at; unique (student_id, parent_id).

**`staff_members`** — id*, school_id*, display_name*, role_title*, initials*, created_at. (Placeholder authors only; OD-15.)

**`event_templates`** — id*, school_id*, template_code* (unique per school), title*, description, category* (`School|In-Class|Occasion` — **only these three**), event_type* (`school_calendar|school_announcement|classroom_activity|field_trip|deadline|celebration|fundraiser|informational|emergency`; internal only, never overrides category), default_location, default_start_time, default_end_time, default_duration, recurrence_type* (`annual_fixed_date|annual_nth_weekday|annual_calculated_date|academic_year_relative|board_calendar_date|one_time|manually_scheduled`), recurrence_rule (jsonb), date_rule (jsonb), deadline_rule (jsonb, e.g. `{"days_before_event":3}`), requires_acknowledgement* (always true), requires_parent_decision*, requires_payment*, default_payment_cents, default_author_role, default_tasks (jsonb, convenience only — real rows live in `event_template_tasks`), default_status, is_active*, is_demo*, source_type*, source_reference, created_at, updated_at.

**`event_template_tasks`** — id*, template_id*, title*, description, sort_order*, is_required*, created_at. When an instance is generated these are **copied** into `update_tasks`; instances never point back at the mutable template list.

**`board_calendar_entries`** — id*, academic_year_id*, entry_date*, end_date (nullable, for ranges), entry_type* (`pd_day|statutory_holiday|winter_break|march_break|first_day|last_day|other`), label*, source_url*, is_verified* (default false), verified_at, created_at; unique (academic_year_id, entry_date, entry_type). The generator uses **only verified rows**.

**`school_updates`** (the dated event instances) — id*, seed_key* (unique deterministic natural key, e.g. `wh-2026-27|PD-DAY|2026-09-02`), school_id*, student_id*, academic_year_id*, template_id (nullable), author_id (nullable → staff_members), title*, description* (plain text; blank line = paragraph, lines starting `• ` = bullets, `**x**` = bold), category* (check `School|In-Class|Occasion`), event_type*, **event_date* (date)**, start_time (time), end_time (time), deadline_date (date), deadline_time (time; null = end of that day), location, requires_acknowledgement* (always true), requires_parent_decision* (default false), requires_payment* (default false), payment_amount_cents (int, required & > 0 when requires_payment), payment_currency* (default `CAD`), is_facility_closed* (default false), closure_reason, source_type* (`board_calendar|observance|demo_school|demo_classroom|manual`), source_reference, is_demo*, status* (`active`), created_at, updated_at.
Checks: `end_time is null or (start_time is not null and end_time > start_time)`; `deadline_date is null or deadline_date <= event_date`.
Indexes: (student_id, event_date), (academic_year_id, event_date), (category), trigram index on `title` (`pg_trgm`) for search.
*(No version columns, no cancelled status — dropped by the owner.)*

**`update_tasks`** — id*, update_id*, title*, description, sort_order*, is_required*, created_at, updated_at. **No assignee, caregiver or assignment column.**

**`update_acknowledgements`** — id*, update_id*, parent_id*, acknowledged_at* (default `now()`), created_at; **unique (update_id, parent_id)**. Immutable: a trigger rejects UPDATE and DELETE.

**`participation_responses`** — id*, update_id*, parent_id*, decision* (`interested|not_interested`), submitted_at* (first answer), updated_at*; unique (update_id, parent_id).

**`task_completions`** — id*, task_id* (**unique** — one tick per item), completed_by_parent_id*, completed_at*, updated_at.

**`payment_confirmations`** — id*, update_id* (**unique** — paid once), confirmed_by_parent_id*, confirmed_at*, amount_cents*, status* (`confirmed`), created_at. Immutable (trigger blocks UPDATE/DELETE).

**`update_completions`** — id*, update_id* (**unique**), completed_by_parent_id*, completed_at*, created_at. Immutable.

**`emergency_alerts`** — id*, school_id*, title* (`SCHOOL CLOSED`), alert_label* (subtitle: `Snow Day Alert` etc.), message* (may contain the token `{date}`), alert_type* (`snow|weather|power_outage|facility|emergency`), closes_facility* (bool), recurrence* (`none|demo_daily`), source_type* (`demo|school|public_alert`), source_name, source_reference, starts_at, ends_at, expires_at, status* (`active|ended`), is_demo*, created_at, updated_at.

**`emergency_alert_acknowledgements`** — id*, alert_id*, parent_id*, occurrence_date* (the local day the acknowledgement belongs to), acknowledged_at*, created_at; unique (alert_id, parent_id, occurrence_date). Immutable.

**`login_credentials`** *(server-only; no client policy)* — id*, student_identifier*, parent_id*, password_hash* (bcrypt via `pgcrypto.crypt`), created_at; unique (student_identifier, parent_id). **`login_attempts`** *(server-only)* — id*, student_identifier*, attempted_at*, succeeded*.

Common rules: `uuid` primary keys (`gen_random_uuid()`), `timestamptz` for real instants, `updated_at` maintained by trigger, every foreign key indexed, deletes `on delete restrict` for history tables and `cascade` only for template→template_tasks and update→update_tasks.

### 2.2 Derived state is computed in SQL, never stored as one status field
Acknowledgement, participation, task, payment and completion stay as separate facts. One internal SQL function (e.g. `public.update_state(p_update_id, p_parent_id, p_tz)` returning a composite) computes: `expired`, `my_acked`, `other_acked`, `all_acked`, `participation` (mine/other/both_answered/agree/agreed_interested/agreed_not), `waived`, `todo_applicable/todo_done`, `pay_applicable/paid`, `completed`, `can_ack`, `can_respond`, `can_toggle_tasks`, `can_pay`, `can_complete`, `progress_percent`, `status_label`, `status_variant`, `stepper_variant`, `layout` (`normal|expired`). **Implement it exactly as Appendix C1.** Every RPC below uses it, so card and detail can never disagree.

### 2.3 RPC functions (all `security definer`, `set search_path = public, pg_temp`)
Every function: resolve the caller with `auth.uid()` → `parent_profiles`; raise if none; verify an **active** `student_parent_relationships` row for the update's student; validate `p_tz` against `pg_timezone_names`; `revoke all … from public, anon`; `grant execute … to authenticated`. Mutations are the **only** write path — revoke INSERT/UPDATE/DELETE on all state tables from `anon` and `authenticated`.

| Function | Returns | Rules enforced |
|---|---|---|
| `get_app_context(p_tz)` | jsonb: `parent{id,display_name,role}`, `co_parent{id,display_name}`, `student{grade}`, `school{name,address,city,province,postal_code}`, `academic_year{id,label,start_date,end_date}`, `device_today`, `first_school_day` | caller's own data only |
| `get_gate_state(p_tz)` | `{gate_active, anchor_date, cap_date, oldest_unacked_update_id, oldest_unacked_event_date}` | **OD-12 exactly** |
| `get_updates(p_tz, p_from, p_to, p_filter, p_search)` | rows with display fields + derived fields (`expired`, `completed`, `my_acked`, `other_acked`, `status_label`, `status_variant`, `progress_percent`, `facility_closed`, `requires_payment`, `payment_amount_cents`, `has_deadline`…) | applies the **gate/visibility** filter first; then date range, filter, and title search; order by `event_date`, `start_time nulls first`, `title` |
| `get_filter_counts(p_tz, p_search)` | jsonb counts for `all, completed, includes_payment, pending_acknowledgement, pending_task, not_completed, missed_deadline` | counts **accessible** updates only (and those matching `p_search`) |
| `get_calendar_markers(p_tz, p_from, p_to)` | rows `(event_date, categories text[])` | accessible only; one entry per distinct category per date |
| `get_update_detail(p_tz, p_update_id)` | jsonb contract in Stage 7 | refuses updates hidden by the gate |
| `acknowledge_update(p_tz, p_update_id)` | detail jsonb | idempotent; allowed after expiry; never for the other parent |
| `set_participation(p_tz, p_update_id, p_decision)` | detail jsonb | requires my acknowledgement; not expired; not paid; update must ask a decision; upsert my row only |
| `set_task_checked(p_tz, p_task_id, p_checked)` | detail jsonb | requires my acknowledgement; not expired/paid/completed; check = insert (error if already ticked); uncheck = delete only if `completed_by_parent_id = me` |
| `confirm_payment(p_tz, p_update_id)` | detail jsonb | exactly the `can_pay` rule; once only |
| `complete_update(p_tz, p_update_id)` | detail jsonb | exactly the `can_complete` rule; once only |
| `get_active_alert(p_tz)` | `{id, title, alert_label, message (date substituted), closes_facility, occurrence_date, acknowledged_by_me}` or null | see Stage 8 |
| `acknowledge_alert(p_tz, p_alert_id)` | the alert object | one row per (alert, parent, occurrence_date); idempotent |

Use distinct error codes (`SK001 not_allowed`, `SK002 expired`, `SK003 locked`, `SK004 not_acknowledged`, `SK005 gate_hidden`, `SK006 invalid_state`) so the client can map them; never return another parent's private data beyond what the screens show.

### 2.4 Generator and recurrence helpers
- `public.western_easter(year int) returns date` (anonymous Gregorian algorithm); Good Friday = −2, Easter Monday = +1.
- `public.nth_weekday(year, month, iso_dow, n)` (n = −1 for "last"); `public.victoria_day(year)` = the Monday on or before May 24.
- `public.generate_academic_year_events(p_academic_year_id uuid, p_student_id uuid default null)` — **idempotent** (`insert … on conflict (seed_key) do nothing`): loads active templates; computes dates from `recurrence_type`/`recurrence_rule` (fixed date, nth weekday, calculated date, academic-year-relative, one-time); for `board_calendar_date` templates uses **only verified** `board_calendar_entries` and **skips** (and reports) any template lacking a verified entry; copies `event_template_tasks` into `update_tasks`; never touches acknowledgement/response/payment/completion tables; never edits other academic years; returns counts `{inserted, skipped_existing, skipped_unverified_board_date}`.
- `public.create_next_academic_year(p_school_id uuid, p_label text, p_start date, p_end date)` — creates a `draft` academic year only. **No** state is carried over from earlier years.
- Official board dates are **never** copied forward from last year: a new year's `board_calendar_entries` must be entered and verified first (document in `docs/ADD_NEW_ACADEMIC_YEAR.md`).

### 2.5 Row Level Security
Enable RLS on **every** table. Policies (SELECT only for clients):
- `schools`, `academic_years`, `staff_members`: rows linked to the caller's student/school.
- `school_updates`, `update_tasks`: rows whose `student_id` belongs to the caller through an active relationship. *(The RPCs add the gate on top; clients should read through the RPCs, not directly.)*
- `update_acknowledgements`, `participation_responses`, `task_completions`, `payment_confirmations`, `update_completions`: SELECT for linked parents (both parents' rows are intentionally visible to each other); **no** INSERT/UPDATE/DELETE policies.
- `parent_profiles`: SELECT own row and the co-parent of a shared student, through a view that omits `auth_user_id`.
- `emergency_alerts`: SELECT for the caller's school. `emergency_alert_acknowledgements`: SELECT **own rows only**.
- `students`, `event_templates`, `event_template_tasks`, `board_calendar_entries`, `login_credentials`, `login_attempts`: **no client access.**
- `anon` role: nothing.
Impersonation test: parent A cannot insert/update/delete any row on behalf of parent B, cannot read another student's data, cannot revoke the co-parent's acknowledgement or untick their task.

### 2.6 Realtime
Add to the `supabase_realtime` publication: `update_acknowledgements`, `participation_responses`, `task_completions`, `payment_confirmations`, `update_completions`, `emergency_alert_acknowledgements`. Set `replica identity full` on `task_completions`. The client will subscribe so one parent's actions appear on the other parent's screen live.

### 2.7 Type generation and SQL tests
Generate `src/types/database.ts`. Write `supabase/tests/` SQL tests (pgTAP if the extension is available, otherwise plain `do $$ … assert` scripts) for: immutability triggers; unique constraints; impersonation attempts; gate maths (OD-12 examples); `western_easter(2027) = 2027-03-28`; `victoria_day(2027) = 2027-05-24`; `nth_weekday(2026,10,1,2) = 2026-10-12`; `nth_weekday(2027,2,1,3) = 2027-02-15`; Labour Day `nth_weekday(2026,9,1,1) = 2026-09-07`; generator idempotency (run twice → zero new rows).

### Stage 2 checklist
- [ ] Every table in 2.1 exists (or was reused), with the listed constraints and indexes; no duplicate/competing tables.
- [ ] RLS enabled everywhere; `get_advisors` security shows no ERROR.
- [ ] Clients cannot write to state tables directly (test with the anon key and with a parent JWT).
- [ ] All RPCs exist with exact signatures; each rejects the wrong caller.
- [ ] `update_state` matches Appendix C1 for every scenario in Appendix C1's test table.
- [ ] Immutable tables reject UPDATE/DELETE.
- [ ] Realtime publication contains the six tables.
- [ ] Generator is idempotent; helper-function tests pass.
- [ ] Types generated; migrations saved in `supabase/migrations/`.


---

## STAGE 3 — EVENT CATALOGUE AND 2026–2027 SEED DATA

**Goal:** the database contains the reusable template catalogue, the verified board calendar, and a realistic dated dataset of about **280 updates** for Sept 1, 2026 – June 30, 2027, plus the two parents' history, so every UI state can be exercised. Nothing is empty, nothing is hard-coded in React. Seed is **deterministic and idempotent** (re-running creates no duplicates and never touches existing user data).

### 3.1 Seed files (run in this order; each safe to re-run)
`supabase/seed/001_core.sql` → `002_staff.sql` → `003_board_calendar.sql` → `004_templates.sql` → `005_generate_updates.sql` → `006_fixtures.sql` → `007_history_states.sql` → `008_alert.sql` → `009_login_credentials.sql`. Provide one documented command (`npm run seed`, using the Supabase CLI / `psql` with `SUPABASE_DB_URL` from `.env.local`) and the equivalent SQL-editor instructions in `README.md`. Use **fixed UUID literals** for school, academic year, student and the two parents so scripts can reference them. Deterministic "randomness" only via `abs(hashtext(seed_key)) % 100` — never `random()`.

### 3.2 Core rows (`001`, `002`)
- **School:** William Hamilton Merritt Public School; address 114 Linwell Rd; city St. Catharines; province ON; postal code L2N 6N8; country Canada; timezone `America/Toronto`.
- **Academic year:** label `2026-2027`, 2026-09-01 → 2027-06-30, `is_current = true`, `status = active`.
- **Student:** identifier `1234`, grade `3`, first/last name `Demo` / `Student` (never displayed).
- **Parents:** `Blessing` (role `Dad`), `Vime` (role `Mom`); both linked to the student (`relationship` = `Father` / `Mother`, `is_active = true`). `auth_user_id` stays null until first login (Stage 4).
- **Staff placeholders (12):** Principal ("Mr. Ahmed" — School Principal), Vice-Principal ("Ms. Laurent"), Office Administrator ("Ms. Wong"), Grade 3 Teacher ("Ms. Carter"), Grade 3 Teacher B ("Mr. Okafor"), Librarian ("Ms. Dubois"), Physical Education Teacher ("Mr. Rossi"), Science Teacher ("Ms. Patel"), Music Teacher ("Ms. Nguyen"), Art Teacher ("Mr. Silva"), Educational Assistant ("Ms. Kim"), Custodial/Facilities ("Mr. Brown"). Initials computed (e.g. "MC"). **All obviously generic placeholders.**

### 3.3 Board calendar (`003`)
Insert every row of **Appendix C5-A** into `board_calendar_entries` with `source_url = https://www.dsbn.org/wp-content/uploads/2026/07/2026-27-school-year-calendar-elementary.pdf` and `is_verified = true`. Before inserting, **re-fetch that PDF and re-verify each date yourself** (the owner wants this checked against the official elementary calendar, not a secondary-school one). If anything differs, stop and report. Sept 1 and Sept 4 are intentionally **not** entered (unknown type → `No Events`).

### 3.4 Template catalogue (`004`)
Create `event_templates` (+ `event_template_tasks`) for **every** title in **Appendix C2** (≈225 templates across School / In-Class / Occasion). Rules:
- `template_code`: `SCH-001…`, `CLS-001…`, `OCC-001…`. `category` exactly `School`, `In-Class` or `Occasion`. `event_type` per Appendix C2 (internal).
- Default flags and default to-do lists follow the **group defaults** in C2.
- `is_demo = true` for activity templates; `is_demo = false` for templates whose dates come from the board calendar or a verified observance.
- `is_active = true` only for templates that produce instances in the 2026–2027 dataset (C3); the remaining templates stay inactive but present so future years can use them.
- Recurrence: set `recurrence_type` + `recurrence_rule` properly (examples: Halloween `annual_fixed_date {"month":10,"day":31}`; Labour Day `annual_nth_weekday {"month":9,"weekday":1,"nth":1}`; Thanksgiving `{"month":10,"weekday":1,"nth":2}`; Family Day `{"month":2,"weekday":1,"nth":3}`; Victoria Day `annual_calculated_date {"algorithm":"victoria_day"}`; Good Friday `{"algorithm":"western_easter","offset_days":-2}`; PD days `board_calendar_date {"entry_type":"pd_day"}`; Lunar New Year / Ramadan / Eid / Diwali / Hanukkah / Vaisakhi / Passover = `manually_scheduled` with the verified date supplied per year — **never** a fixed Gregorian rule).

### 3.5 Dated instances (`005`, `006`)
- Use `generate_academic_year_events()` for everything the templates can compute (fixed-date and rule-based occasions, board days).
- Insert the remaining demo instances directly with deterministic `seed_key`s following **Appendix C3** (budget per group, cadences, time and payment ranges, content rules).
- Insert the **named fixtures** of **Appendix C4** exactly as specified (they exist to exercise every UI state).
- Never place a school/in-class activity on a closed day (Appendix C5-A) or on a weekend; if a rule lands on one, move to the next school day. Weekend dates may carry **occasion** cards only.
- Content rules for every description: 2–4 plain sentences, Grade 3 appropriate, neutral, no real phone numbers/emails/URLs, no teacher names inside the text, no student-specific or performance information, no claim that the event really happened. Bring-lists use `• ` bullets. Every payment amount is a believable small CAD amount ($2–$25).

### 3.6 History states (`007`)
Insert acknowledgements, answers, ticks, payments, completions as follows (always `on conflict do nothing`; timestamps in `America/Toronto` before the event/deadline, never in the future):
- **Blessing** has acknowledged **every update dated before 2026-11-21**, plus the upcoming fixtures marked ✓ in C4.
- **Vime** has acknowledged every past update **except** the ones C4 marks ✗ and **every past update dated 2026-11-18 → 2026-11-20**; she has acknowledged **no update dated after 2026-12-16**. (Result: Blessing has no gate; Vime's gate is active, anchor = 2026-12-16, cap = 2026-12-31, oldest unacknowledged = 2026-10-22.)
- Bulk past updates (not fixtures), deterministic by `abs(hashtext(seed_key)) % 100`: updates with nothing else to do → both acknowledged, completed by a deterministic parent for 70 %, left uncompleted (expired) for 30 %; with to-dos → ticks split between parents, completed 70 %; with a decision → both Yes 60 %, both No 10 %, different 15 % (expired conflict), one missing 15 % (expired incomplete); with payment and both Yes → paid by a deterministic parent, completed 75 %.
- Upcoming bulk updates: no acknowledgements (0 %).

### 3.7 Demo alert (`008`)
One `emergency_alerts` row: title `SCHOOL CLOSED`, alert_label `Snow Day Alert`, alert_type `snow`, message exactly per OD-13 with the `{date}` token, `closes_facility = true`, `recurrence = demo_daily`, `source_type = demo`, `source_name = Demo`, `is_demo = true`, `status = active`. No other alert rows. (Real alert integrations: Appendix C7.)

### 3.8 Login credentials (`009`)
Insert `login_credentials` for student `1234`: Blessing / `dad`, Vime / `mom`, stored **only as bcrypt hashes** (`crypt(password, gen_salt('bf'))`). The two literals appear only in this one seed file, labelled `DEMO ONLY – owner approved`. Document in `docs/` that these must be replaced before any real use.

### 3.9 Date verification (mandatory)
Write `supabase/tests/dates.test.sql` (or a Vitest script that queries the database) asserting every board entry against C5-A, the rule-based occasions against C5-B, and that no non-occasion update falls on a closed day or weekend. Verify any C5-B row marked **VERIFY** from an official/reliable source before seeding; if you cannot verify it, **omit it** and say so.

### Stage 3 checklist
- [ ] Re-running every seed file twice changes no row counts.
- [ ] ≈280 `school_updates` exist for `2026-2027`; counts per group match C3 (±10 %).
- [ ] Every board date matches the official elementary PDF; Sept 1 & 4 absent.
- [ ] Easter-based dates, Labour Day, Thanksgiving, Family Day, Victoria Day computed by the generator match C5.
- [ ] All C4 fixtures present with the exact states; Vime's gate state = {active, anchor 2026-12-16, cap 2026-12-31, oldest unacked 2026-10-22}; Blessing's gate = inactive.
- [ ] `select count(*) from school_updates where is_demo` > 0 and board/observance rows have `is_demo = false`.
- [ ] Exactly one alert row; no other alerts.
- [ ] `login_credentials` holds hashes only.
- [ ] No existing user data was changed.


---

## STAGE 4 — AUTHENTICATION, APP SHELL, NAVIGATION, LOGIN, MORE, DATA LAYER

**Goal:** a parent can log in with the two demo passwords, land on the Calendar tab, move between the three tabs, open the (still empty) detail layer, and log out. All data access goes through a typed, tested data layer. Visuals match `LoginScreen`, `AppHeader`, `BottomBar`, `MoreScreen` exactly.

### 4.1 Edge Function `parent-login` (server side; deploy with the Supabase MCP)
- `POST` body `{ studentId: string, password: string }`. `verify_jwt = false` (it runs before login). CORS restricted to the allowed origins from an env var.
- Steps: trim and validate input → count recent failures in `login_attempts` for that student ID (lock out after 5 failures in 15 minutes, still answering with the same generic error) → find the `login_credentials` rows for the student ID and test the password against each `password_hash` with `crypt()` (always run a dummy comparison so timing does not reveal whether the ID exists) → on match load the `parent_profiles` row.
- If the profile has no `auth_user_id`: create the auth user with the Admin API (`email = parent-{profile.id}@skool-demo.example`, `email_confirm: true`, a random 32-byte password nobody ever sees) and save its id on the profile.
- Create a session **without any stored password**: `auth.admin.generateLink({ type: 'magiclink', email })` → take `properties.hashed_token` → `anonClient.auth.verifyOtp({ type: 'magiclink', token_hash })` → return `{ access_token, refresh_token, expires_in, display_name }`.
- Any failure → HTTP 401 `{ error: "invalid_credentials" }` (never say whether the ID or the password was wrong). Log attempts (`succeeded` true/false).
- Uses `SUPABASE_SERVICE_ROLE_KEY` from the Edge Function environment only. Never returned, never logged, never in `src/`.
- **Hardening to report to the owner:** public sign-ups should be disabled in Supabase Auth settings. If you cannot change it through MCP, give the owner three plain-language steps to do it in the Supabase dashboard.

### 4.2 Auth in the app
- `src/lib/supabase.ts`: one client (`persistSession: true`, `autoRefreshToken: true`), anon key from `VITE_SUPABASE_ANON_KEY`.
- `useSession()` provider: `login(studentId, password)` calls `supabase.functions.invoke('parent-login')` then `supabase.auth.setSession(...)`; `logout()` signs out, calls `queryClient.clear()`, resets in-memory tab state, navigates to `/login`.
- Route guard: no session → `/login`; session on `/login` → `/calendar`.
- **OD-02:** on the very first render of the page (cold start / reload) always `replace` the URL with `/calendar`, whatever the previous URL was (including `/updates`, `/more`, `/event/…`).

### 4.3 Device time hooks (`src/lib/time.ts`)
- `deviceTimeZone()` → IANA string, with `'UTC'` fallback.
- `useToday()` → local date string `yyyy-MM-dd`; schedules a timer for the next local midnight and re-checks on `visibilitychange`/`focus`; consumers re-render on rollover.
- Pure helpers: `toLocalDate`, `startOfWeek` (Sunday), `addMonthsClamped`, `formatters` for every format in A9 U-19 (`en-CA`, built with `Intl`/`date-fns`, never hard-coded month names). **Unit-test these.**

### 4.4 Routing and tab keep-alive
- Routes: `/login`, `/calendar`, `/updates`, `/more`, `/event/:id`.
- The three tab screens stay **mounted** once visited (hidden with `visibility:hidden; position:absolute; inset:0; pointer-events:none` — not `display:none`, so scroll offsets survive). Per-tab state (view mode, selected date, filter, search text, scroll offset) lives in an in-memory `TabStateProvider`.
- `/event/:id` renders in a **detail layer** on top of the current tab (the tab underneath stays mounted and keeps its scroll). Opening pushes a history entry; **Back** (header chevron or Android Back) pops it and restores the exact tab state. Detail screens do not show their own tab as "active" differently from the tab they were opened from (the BottomBar shows the origin tab as active).
- Android Back with a dialog open closes the dialog first (history guard per OD-06).
- Tapping the already-active tab does nothing (Figma leaves re-selection unprovided).
- Expose CSS variables on the shell: `--header-h` (64 px), `--alert-h` (0 px until Stage 8), `--bottombar-h`. Every sticky offset is computed from them.

### 4.5 `AppHeader` (94:1826)
White bar, width 100 %, height 64 px, shadow `0 2px 5px rgba(5,53,77,.10)`, `BrandRow` padding 16, **`Brand / Wordmark`** "skool" (Unbounded 32 px `#05354D`, capitalised) on the left; **`LeadingIcon`** (99:1843) and **`TrailingIcon`** paper-plane (102:1862) exactly as drawn. **Both icons are inert** (the paper-plane is out of scope by annotation; the leading icon has no documented behaviour — render it inert and put the question "what should the left header icon do?" in your stage report). Sticky at the top, z-index 40. On detail screens the header is replaced by `EventHeader` (Stage 7).

### 4.6 `BottomBar` / `BottomNavigation` (113:2524 / 123:522)
Fixed to the bottom of the shell (never wider than 402 px), white pill `border-radius:100px`, width 302, centred, `justify-content: space-between`, vertical padding 12, shadow `0 2px 4px rgba(5,53,77,.10)`. **Horizontal padding differs per active tab (this is how Figma draws the three variants, nodes 123:493 / 123:492 / 123:491):** Calendar active → left 12 / right 20; Updates active → 20 / 20; More active → left 20 / right 12 (More variant shadow `0 2px 2px rgba(5,53,77,.10)`); bar shadow `0 -2px 2px rgba(0,0,0,.15)`; bottom padding 8 px + `env(safe-area-inset-bottom)`. Three tabs: **Calendar**, **Updates**, **More**.
- Active tab (`NavigationTab / CalendarActive`, `/ UpdatesActive`, More active variant): background `rgba(5,53,77,.10)`, `border-radius:52px`, padding `12px 16px`, icon 24 px + label (Public Sans 600 14 `#05354D`) with 4 px gap.
- Inactive (`NavigationIcon / CalendarInactive`, `/ UpdatesInactive`, `/ MoreInactive`): 52×48 hit area, 20 px icon, no label.
- Do **not** render `System / HomeIndicator`.
- Hit areas ≥ 44 px even where the visual is smaller.

### 4.7 `LoginScreen` (140:1593) — build exactly
- Background `#E5E5E5`; no header, no bottom bar, no alert.
- Wordmark (Unbounded 400, 76.495 px, `#05354D`) at the Figma position (left 76 / top 188 of an 874 px frame → centred horizontally).
- `LoginForm` (140:1641): white card, width 370, padding 16, radius 16, gap 28, top 266, shadow as other cards. Inside: `Greeting` "Hello Parent👋" (600 20 `#191C1B`); `Fields` (gap 16): `StudentIdField` and `PasswordField` — border `1px #E5E5E5`, radius 8, padding `8px 12px`, placeholder text "Student ID" / "Password" (400 12 `#72787D`); typed text 400 14 `#191C1B`. `LoginButton` (140:1667): `#05354D`, radius 8, width 140, padding `12px 10px`, label "Login" (600 16 white), centred.
- Below the card: the hint text node `225:622` exactly as designed (12 px `#72787D`, centred, top ≈ 553).
- Behaviour: button **disabled until both fields contain text** (disabled look: `opacity .4`, no shadow); Enter submits; double-submit blocked; success → `/calendar`; wrong credentials → `Invalid Credentials` per U-09; network failure → the U-09 toast text. Student ID field: `autocomplete="username"`, `inputmode="text"`, no auto-capitalise/autocorrect. Password field: `autocomplete="current-password"`.
- **Eye icon (OD-03):** appears only when the password has ≥ 1 character; sits inside the field on the right (20 px icon, 8 px padding, hit area 44 px); tap toggles `type=password`/`text`, keeps focus and caret position; `aria-label="Show password"`/`"Hide password"`; the field's size never changes.
- When the Android keyboard opens, the form stays visible (`interactive-widget=resizes-content` plus `scrollIntoView({ block: 'center' })` on focus).

### 4.8 `MoreScreen` (140:1267) — build exactly
`AppHeader`; `MenuGrid` = two rows (140:1566 at top 104, 140:1577 at top 252), each row two tiles, gap 16, row width 370 at left 16. Each tile (width 177): grey block `#D9D9D9`, height 100, radius 20 (`MenuTile / Placeholder`) + label **"Coming Soon"** (400 16, `rgba(25,28,27,.5)`), gap 4. **Tiles are inert.** `LogoutButton` (140:1592): text **LOGOUT** (600 16 `#191C1B`) centred, ≈ 84 px below the second row (verify against Figma at 874 px height). Tap → Logout dialog from OD-04 with the 40 % dim; Cancel/outside/Back closes; Log out → `logout()`.

### 4.9 Data layer (`src/lib/api/`)
- Typed wrappers, one per RPC in 2.3, returning typed objects and throwing `ApiError` with the error code mapped from `SK00x`.
- TanStack Query: `staleTime` 30 s for lists, 0 for detail; query keys include `p_tz` and the parent id. **Optimistic mutation helper** that (1) cancels in-flight queries, (2) applies the optimistic change to the cached detail and to the matching card/count caches, (3) calls the RPC, (4) replaces the cache with the server's returned detail, (5) on error restores the snapshot, plays the shake, shows the U-09 toast.
- `useRealtimeSync()` subscribes to the six Realtime tables (Stage 2.6), debounces 300 ms, and invalidates only the affected update's detail + list/count/marker queries. Unsubscribe on logout.
- Never read the state tables directly except through these wrappers.

### Stage 4 checklist
- [ ] Wrong password → `Invalid Credentials`; right password (`1234` + `dad`/`mom`) → Calendar tab. Both parents get **different** `parent_profiles` after login.
- [ ] No service-role key in the bundle (`grep` the build) and no plaintext password in the database.
- [ ] Page reload on `/updates`, `/more` or `/event/x` returns to `/calendar`.
- [ ] Eye icon appears only after typing; toggling works; field size unchanged.
- [ ] Tab switching keeps each tab's state; Android-style Back works with the detail layer and dialogs.
- [ ] Logout dialog Cancel/Confirm behave; confirm clears caches and returns to Login.
- [ ] Header and BottomBar match Figma screenshots at 402 × 874 (side-by-side images saved under `docs/qa/stage4/`).
- [ ] At 360 px width there is no horizontal overflow; on a 1280 px desktop the outside is black.
- [ ] Unit tests for `time.ts` pass.


---

## STAGE 5 — SHARED EVENTCARD AND THE CALENDAR SCREEN (MONTH + WEEK)

**Goal:** `EventCard` (used by Calendar and Updates) in every variant, then `CalendarScreen / MonthView` (44:2566) and `CalendarScreen / WeekView` (49:2866) with a continuous date list that stays perfectly in sync with the calendar. All content comes from the RPCs of Stage 2.

### 5.0 `EventCard` (49:2653) — shared component, built first
Props come straight from `get_updates` rows (no business logic in the component): `title, category, location, start/end time, deadline, requiresPayment, paymentAmount, isFacilityClosed, expired, completed, statusLabel, statusVariant, progressPercent`.

**Interaction:** the **entire card and every child** (title, badge, status, progress) is one tap target → opens `/event/:id`. No child has its own action. Press feedback: scale to 0.985 over 120 ms.

**Anatomy (top → bottom, white, radius 16, padding 16, gap 12, width 370 max, shadow `1px 1px 3px rgba(0,0,0,.10)`):**
1. **`EventCard / Header`**: `EventCard / Title` (600 16/20 `#191C1B`, up to 2 lines then ellipsis, flexible width) + `EventCategoryBadge` (pill, 1 px border, radius 30, padding `4px 8px`, label 700 10/13 UPPERCASE): `SCHOOL` (border+text `#1B6775`), `IN-CLASS` (`#719B50`), `OCCASION` (`#B71ABA`). Category comes from the database field `category`; **never** derive it from `event_type`.
2. **`EventCard / Details`** — rendered only if at least one of these exists; **OCCASION cards normally have none** (header + divider + footer only):
   - left stack (`EventCard / Metadata`, gap 4): `EventMetadata / Payment` pill **above** the rows when `requiresPayment` (`$` icon + "Payment Required", 600 12 `#27845B`, background `#D4E6DE`, radius 35, padding `4px 8px`); `EventMetadata / Location` (pin icon 12.5 + text 400 12/18 `#72787D`; hidden if no location); `EventMetadata / Time` (clock icon + `h:mm a – h:mm a`; hidden if date-only).
   - right: `EventCard / Deadline`: "Deadline: " (400 12 `#72787D`) + date `MMM d, yyyy` (600 12 black). Hidden when there is no deadline. Read the exact alignment from Figma.
3. If `isFacilityClosed`: **`EventCard / Availability`** — red tag (`#C94C4C`, radius 4, padding `4px 8px`) with **`Facility Closed`** (700 14 `#FCF4F4`) in place of the Details block.
4. `EventCard / Divider` (1 px).
5. **`EventCard / Footer`** (width 338): `EventStatus` above `EventProgress`.
   - **`EventProgress`**: `EventProgress / Track` height 6, radius 60, `#829AA6` at 50 %; `EventProgress / Fill` height 6, radius 60, `#05354D`, width = `progressPercent %` of the track; `EventProgress / Value` ("NN%", 700 12/18 `#05354D`) at the right (fixed value column ≈ 38 px, track takes the rest; Figma: track 300 + value).
   - **`EventStatus`**: a small tooltip-like tag — background `#05354D`, radius 4, padding `2px 4px`, label 500 10/18 white — with `EventStatus / Icon` (12×10 caret, vertically flipped so it points **down**) sitting **exactly on top of the fill's end**. Compute `x = fillEndX`, place the tag so the caret is at `x`, clamp the tag inside the footer (0 … trackWidth − tagWidth) and clamp the caret inside the tag (≥ 6 px from its edges). Measure the tag with `ResizeObserver`. Variants: **in progress** as above; **not started (0 %)**: fill invisible, tag at the far left with a **square bottom-left corner** (other three corners radius 4) joined to the caret notch pinned left (Figma 137×10 notch); **completed**: tag `#27845B` with `Completed`, fill `#27845B` at 100 %, value `#27845B`, tag aligned to the right end; **expired**: tag `#C94C4C` with `Missed Deadline`, fill + value `#C94C4C`.
   - Percent / label / variant are **given by the server** (OD-10). The component never computes them.
6. **Expired card style (`EventCard / Expired`, 59:27):** the whole card becomes `rgba(255,255,255,.6)`; title `#72787D`; badge border+text `#72787D`; deadline date `#C94C4C`; footer in the red variant. (Completed cards that merely passed their date stay normal with the green footer.)
- Animation of footer changes (fill width, tag position, label crossfade) is specified in Stage 9; build the component so `progressPercent` changes animate rather than jump.
- Accessibility: card is a link with `aria-label="{title}, {category}, {statusLabel}, {percent} percent"`.
Build all variants in `/__kit` and compare with Figma screenshots (default, with payment, occasion, facility closed + completed, expired, 0 %, 35 %, 60 %, 83 %, 100 %, 2-line title).

### 5.1 Screen structure (regions never scroll; only the list scrolls)
`flex column, height 100dvh`: `AppHeader` → *(Compact alert slot, Stage 8)* → `CalendarHeader` → `Calendar / Content` (panel + legend) → **list scroller (`flex:1; overflow-y:auto; overscroll-behavior-y: contain`)** → `BottomBar` (overlay at the bottom; list has bottom padding = bar height + 16). The **Blank Spot** (226:636 / 226:635 gradient, `#E5E5E5` → transparent over ≈ 24 px) sits at the top of the list region so cards fade under the calendar. Use `--header-h` and `--alert-h` variables; nothing is hard-coded to 874 px.
Fallback if collapsing the panel's `height` drops below 60 fps on a mid-range Android profile: keep the list full-height and animate `transform: translateY` of calendar + list top spacing instead.

### 5.2 `CalendarHeader` (44:2567) and `Today Button` (226:648)
`MonthHeading / Label` shows **month and year of the selected date** (`MMM yyyy`, 600 20/28 `#05354D`, letter-spacing −0.55 px) at the left, padding-x 16. At the right: `Today Button` (52×26, label "Today", exact style from Figma) — **visible only while the selected date ≠ today** (fade + scale-in 180 ms). Tap → selected date = today, calendar pages to today's month/week with the correct direction animation, list scrolls smoothly to today's heading. If today is beyond the access cap the button stays hidden (U-13).

### 5.3 Month view panel (44:2216)
- White panel radius 12, padding 8, shadow; `Calendar / WeekdayHeaders` (`SUN … SAT`, 600 10, `SUN` `#05354D`, others `#72787D`, padding-y 4); `Calendar / MonthGrid` = 7 columns × **5 or 6 rows of 48 px** (rows = weeks needed, Sunday-first); the panel height animates when the row count changes.
- `CalendarDay` (padding `4px 10.4px`, radius 8, height 48): `CalendarDay / Date` is a 28 × 28 circle with the number (400 15/20 `#191C1B`); below it `CalendarDay / EventIndicators` (height 8) with `EventIndicators / Dots` — **one 6 px dot per category present that day**, max three, in the order School, In-Class, Occasion (`EventIndicator / Dot1/Dot2/Dot3`). **Dot colours (OD-20): School `#1B6775`, In-Class `#719B50`, Occasion `#B71ABA` — identical to the legend swatches and the category badges on every screen** (Figma's Week frame draws the School dot as `#498591`; the owner replaced it with `#1B6775`); **not an event count.**
- States: **default**; **out-of-month** (`opacity .35`, tappable: selects and pages to that month); **`CalendarDay / Today`** (cell `rgba(243,244,242,.4)`, circle `#F3F4F2` with `CalendarDay / Highlight` ring inset 1 px `#244C65`, number `#05354D`); **`CalendarDay / Selected`** (cell `#F3F4F2`, circle `#05354D`, shadow `0 1px 1px rgba(0,0,0,.05)`, number white; when today is selected, Selected wins and the ring is omitted); **blocked by the 15-day gate** (U-13).
- Markers come from `get_calendar_markers` for the visible month ± 1 month (prefetched, cached).
- `CalendarLegend` (49:3173): three `LegendItem`s (8 px `LegendItem / Swatch` circle + `LegendItem / Label` 500 11 `#42474D`): School `#1B6775`, In-Class `#719B50`, Occasion `#B71ABA`; opacity .8; **display-only**.

### 5.4 Week view panel (49:2866)
- Panel height ≈ 131: `Calendar / WeekStrip` (49:3265) = 7 `WeekDayColumn`s (each ≈ 50.57 wide: `WeekdayHeader` + `CalendarDay`), then `CalendarLegend` (91:662) and **`CalendarLegend / Surface`** (91:677): a 40 × 4 pill handle centred at the bottom of the legend (visual 40×4, **hit area ≥ 44 px tall**).
- The week shown is the Sunday–Saturday week containing the selected date. Same `CalendarDay` states and markers as Month, with one difference: in the Week view the selected state highlights the **entire `WeekDayColumn`** (weekday label + day cell) with `#F3F4F2` and radius 8 (node 49:3290), while the date circle itself is navy `#05354D` with a white number (node 49:3293).

### 5.5 Gestures (OD-16, U-11, U-14) — use Pointer Events with `touch-action: pan-y` on the panel
- **Horizontal swipe on the panel:** axis-lock after 8 px; commit when |dx| > 48 px or velocity > 0.35 px/ms; page slides (300 ms, Stage 9 curve) to the previous/next month (Month) or week (Week); selected date moves per U-11 (same day-of-month clamped / ±7 days; clamped to the cap and to Aug 1 2026 – Jul 31 2027 — at the bounds the page rubber-bands back); then the list scrolls to the new selected date.
- **Month → Week:** when the list has scrolled down > 24 px **or** the panel is dragged upward > 40 px. Animate the grid → week strip with a cross-fade while the height shrinks; the week shown contains the selected date; `CalendarLegend / Surface` fades in.
- **Week → Month:** **only** by dragging `CalendarLegend / Surface` downward (> 40 px or a flick). The panel follows the finger (height tracks the drag between week and month heights, rubber-band beyond), then springs to the final state. Scrolling the list to the top does **nothing** to the panel.
- While a drag/swipe is active, ignore list scroll events to avoid fighting.

### 5.6 The continuous list
- One continuous list of **every calendar date** (not just selected-date events). For each date a `<section data-date="yyyy-MM-dd">`: `UpdatesList / DateHeading` (`EEEE, MMM d`, 600 14/22 `#72787D`, padding-left 16) then **one** of: the day's `EventCard`s (gap 12), or `ClosureNotice / Message` (**`Weekend - Facility Closed`**, 400 14 `#72787D`, centred) for a weekend with no events, or `EmptyState / Message` (**`No Events`**, same style) — OD-14, U-21. Read exact spacings between heading, cards and sections from Figma.
- Range: **Aug 1, 2026 – Jul 31, 2027** (U-12). Load in chunks (initial = selected date −30 / +60 days; extend when a sentinel is within ~600 px of either edge; when prepending, preserve the visual position by compensating `scrollTop`). Each chunk = one `get_updates(p_from, p_to)` call (filter `all`, no search). Use `content-visibility: auto` + `contain-intrinsic-size` on sections to keep scrolling smooth.
- **Gate (OD-12, U-13):** if `get_gate_state.gate_active`, the list ends at `cap_date` and the final element is `UpdatesList / PaginationHint` (105:1869) — text `Acknowledge the oldest updates to see more` (600 14/22 `#72787D`, "oldest updates" underlined; whole phrase tappable). Tapping scrolls to the date of the oldest update this parent has not acknowledged and flashes that card (2 px `#05354D` outline fading over 900 ms); the selected date follows.
- Tapping a card opens the detail layer; **Back** returns to exactly the same selected date and scroll offset.

### 5.7 Two-way synchronisation (the heart of this screen)
State: `selectedDate`, `viewMode`, `pageAnchor`, `source` (`'init' | 'calendar' | 'list' | 'swipe' | 'today'`), `programmaticUntil` timestamp.
1. **Initial load:** `selectedDate = today` (device-local) if accessible, else the cap date (U-13); list jumps **instantly** (no animation) so today's heading is at the top; Month view; Today Button hidden.
2. **Calendar → list** (date tap, swipe commit, Today tap, PaginationHint): set `source`, update `selectedDate`, `scrollIntoView` the section's top (smooth, ≈ 450–600 ms), set `programmaticUntil = now + 700` (or until `scrollend`). Scroll handlers ignore the list while `programmaticUntil` is in the future.
3. **List → calendar:** on scroll (rAF-throttled) compute the **top date** = the first section whose bottom edge is below the list's top (cache section offsets; recompute on resize/chunk load). If it differs from `selectedDate`, set `selectedDate` with `source = 'list'` (this must **not** scroll the list again); the calendar highlights the date and, if that date is outside the displayed month/week, **pages** to it with a direction-aware slide.
4. The Today Button, month heading and highlight always derive from `selectedDate`.
5. No feedback loops: every update carries its `source`; each listener ignores updates whose source is itself.
6. Realtime/refetch updates must preserve scroll position (anchor on the top section).
Selected-date and view-mode state live in the per-tab store (OD-02): switching tabs and returning restores them.

### Stage 5 checklist
- [ ] `/__kit` shows every EventCard variant; side-by-side screenshots match Figma within 1 px for layout and exact colours.
- [ ] Month and Week screenshots (402 × 874) with seeded data match Figma structure (header, panel, legend, list, bottom bar).
- [ ] Every date in Aug 2026 – Jul 2027 has a row (spot-check: a weekend, Thanksgiving, Dec 24, Sept 1, Sept 4, Aug 15, Jul 1); out-of-year days say `No Events`.
- [ ] Calendar → list and list → calendar sync both ways with no jitter/loops; Today Button appears/disappears correctly and returns to today.
- [ ] Horizontal swipe pages months (Month) and weeks (Week); selected date follows U-11.
- [ ] Month → Week by scrolling down; Week → Month **only** via the handle; scrolling to top does not expand.
- [ ] Dots: one per category, never a count; blocked dates have none.
- [ ] Logged in as Vime: list ends at 2026-12-31 with the hint; tapping it scrolls to Oct 22, 2026 ("Library Book Return"); blocked dates are inert. Logged in as Blessing: no hint, whole year visible.
- [ ] Back from a detail returns to the same date/scroll. No console errors; ≥ 55 fps while swiping/scrolling in a throttled Android-emulated profile.


---

## STAGE 6 — UPDATES SCREEN: SEARCH, FILTERS, ENDLESS LIST, THE 15-DAY LIMIT

**Goal:** `UpdatesScreen` (49:3469) — an endless, date-grouped list of **every update in the academic year** (past, expired, upcoming), with search, one-at-a-time filters, the owner's 15-day access limit, and the Today button.

### 6.1 Layout (regions never scroll; only the list scrolls)
`AppHeader` → *(Compact alert slot)* → **`Search Bar`** (226:652; left 16, width 371) → **`UpdateFilters`** (49:3670) → list scroller → `BottomBar`. Blank Spot gradient (226:631, ≈ 194 px tall in Figma: `#E5E5E5` → transparent) fades the list under the fixed regions. Bottom bar shows **Updates** as the active tab.

### 6.2 Search
- `Search` (226:624): white, `1px #D9D9D9`, radius 8, padding `12px 14px`, gap 8, magnifier icon 16, placeholder **`Search Events`** (400 14 `#72787D`), typed text 400 14 `#191C1B`. **No clear button** (not in Figma). Enter closes the keyboard.
- Matching: case-insensitive, accent-insensitive **substring on the `EventCard / Title` only**, debounced 150 ms; server-side (`p_search`). Search is **scoped to the selected filter** and to what the gate allows.
- No match → hide **all** cards, all date headings, the `PaginationHint`, `No Events`/weekend rows, and show only **`Search Result / No Event`** (U-02: Figma component, or the text `No results found`). Clearing the text restores the list and scroll position.

### 6.3 Filters (`UpdateFilters / Options`, 49:3670)
- Chips in this fixed order (backend gives the counts, shown as `Label (N)`): **All**, **Completed**, **Includes Payment**, **Pending Acknowledgement**, **Pending Task**, **Not Completed**, **Missed The Deadline**.
- Chip style: pill (radius 9999, padding `8px 12px`, gap 8 between chips, row padding-x 16). **Active:** `#05354D`, label 600 13 white, shadow `0 1px 1px rgba(0,0,0,.05)`. **Inactive:** `#D9D9D9`, label 400 13 `#42474D`.
- **Only one filter at a time.** Selecting a chip moves it to the **far left** of the row (FLIP animation, Stage 9) and scrolls the row back to the start; `All` resets (and returns to the natural order). Selecting the active chip again does nothing.
- **`FilterScrollIndicator`** (49:3673): the two 16 × 38 edge fades (`#E5E5E5` → transparent) stay **fixed** at the left and right edges at all times (it is *not* a scrollbar, not scrollable, not draggable). `UpdateFilters / Surface` is the 8 px end spacer.
- Definitions (server-side, Appendix C1): `completed`; `includes_payment` (any update that has payment, in any state); `pending_acknowledgement` (**either** parent has not acknowledged — even if I did); `pending_task` (applicable to-dos not all ticked, not expired, not completed); `not_completed` (everything not completed, **including expired**); `missed_deadline` (expired and not completed). Counts include **only updates the parent may currently see** (gate) and that match the current search text.
- Filter + search combine: results = filter ∩ search.

### 6.4 The list
- **Academic-year dates only** (U-12): Sept 1, 2026 → June 30, 2027, ordered by event date. Shown in the same row types as Calendar (`DateHeading`, `EventCard`, `ClosureNotice / Message`, `EmptyState / Message`).
- With filter `All` and no search: **every date** has a row (U-15). With any other filter or a search: only dates with matching events.
- Endless scrolling: load chunks of ~45 days via `get_updates(p_from, p_to, p_filter, p_search)` in both directions, preserving the scroll position when prepending; `content-visibility: auto` on sections. Past and expired updates are always scrollable (subject only to the gate).
- **Initial position:** today's date heading at the top of the list (if today is inside the year and accessible; before Sept 1 → the first date; after Jun 30 → the last date; beyond the gate cap → the cap date). Position restored when returning from a detail screen and when switching tabs (OD-02 state).
- **Today Button (U-01):** floating pill, right-aligned, 12 px above the BottomBar, appears when today's heading is out of view (fade + scale 180 ms), tap → smooth scroll to today's heading. Hidden when there is no accessible today.

### 6.5 The 15-day access limit on this screen (OD-12)
- `get_gate_state` is fetched on mount, after every acknowledgement (including Realtime events from the other parent) and at local midnight.
- When the gate is active, the list stops at `cap_date`; nothing after it is rendered, counted, filterable or searchable.
- The **final** element is `UpdatesList / PaginationHint` (105:1869): `Acknowledge the oldest updates to see more` with "oldest updates" underlined; tapping anywhere on it scrolls to the **oldest past update this parent has not acknowledged** (even if a filter/search currently hides it — reset to `All`/empty search first, then scroll) and flashes its card (2 px `#05354D` outline, fade 900 ms).
- When the parent acknowledges that update and no past unacknowledged update remains, the gate turns off: the hint fades out, the cap lifts, and the remaining academic year loads below (smoothly appended; no jump).
- The hint is hidden while no results are shown and when the gate is inactive.

### 6.6 Data refresh behaviour
- Returning from a detail screen refetches the affected rows. A card that **no longer matches** the active filter collapses out (height → 0, 240 ms) after the list is visible again — never mid-scroll.
- Realtime events from the other parent (their acknowledgement, answer, tick, payment, completion) update cards, counts and the gate with the standard crossfade; they never move the scroll position.

### Stage 6 checklist
- [ ] Seven chips in order with correct counts for each parent; counts change when a parent acknowledges and when the other parent acts (Realtime).
- [ ] Selecting a chip moves it to the far left, scroll resets, one chip only; indicator fades never move.
- [ ] Search matches titles only, inside the selected filter; empty result shows only the no-result component (no dates, no hint).
- [ ] Filter = `Includes Payment`, `Pending Task`, `Missed The Deadline` produce exactly the C4 fixtures expected (list them in the report).
- [ ] Vime: list ends on 2026-12-31 then the hint; tap → scrolls to "Library Book Return" (Oct 22); after acknowledging it and the other missed updates (Nov 5, Nov 18–20) the hint disappears and Jan 1 → Jun 30 appears. Blessing: full year, no hint.
- [ ] Past/expired updates scrollable; closure cards show `Facility Closed`; weekends show `Weekend - Facility Closed`.
- [ ] Today Button logic; return-from-detail restores position; Android-emulated scrolling ≥ 55 fps with ~280 updates.
- [ ] Screenshots vs Figma (default, filter selected, searching, no results, hint visible) saved in `docs/qa/stage6/`.

---

## STAGE 7 — EVENT DETAILS: ALL THREE LAYOUTS, ALL ACTIONS

**Goal:** `EventDetailsScreen / Payment` (65:189), `/ Task` (86:119) and `/ Expired` (65:732) are **one screen component with three layouts** driven by the server's `get_update_detail`. Plus the popup `AcknowledgementDetails` (65:1061), the fixed progress/completion card and every action in OD-05 … OD-11.

### 7.1 Routing and chrome
Opened by tapping any `EventCard` (route `/event/:id`, detail layer over the origin tab). Header = **`EventHeader`** (105:2034): white bar (padding `12px 16px`, shadow), **back chevron** (8×20) + event title (600 20 `#05354D`, up to 2 lines, ellipsis) + `EventCategoryBadge` (informational, not tappable). Back chevron and Android Back return to the origin tab state. Blank Spot gradient (226:634) under the header. The **Compact alert** (Stage 8) sits **above** this header. `BottomBar` is visible with the origin tab active.
Layout chosen by the server: `layout = 'expired'` when the update is expired **and not completed** → Expired layout; otherwise Normal layout (Payment/Task sections appear only if the update has them). An already-completed update that later passes its date stays in the Normal layout, read-only.

### 7.2 `get_update_detail` contract (what the screen renders)
```
{ id, title, description, category, event_date, start_time, end_time, location,
  deadline_date, deadline_time, deadline_countdown_text (or null), requires_payment, payment_amount_cents,
  author: { display_name, role_title, initials },
  layout: 'normal' | 'expired', expired: bool, completed: bool,
  acknowledgements: [{ parent: 'Blessing'|'Vime', is_me: bool, acknowledged_at | null }],
  my_acked, other_acked, notice_variant: 'none'|'waiting_for_me'|'waiting_for_other'|'confirmed',
  participation: null | { mine: 'interested'|'not_interested'|null, other: …|null, mine_logged_at, other_logged_at,
                          both_answered, agree, agreed_not_interested, conflict_visible, final_conflict (after expiry) },
  tasks: [{ id, title, checked_by: null|'me'|'other', checked_by_name, can_toggle }],
  todo_applicable, todo_done,
  payment: null | { applicable, paid, paid_by_me, paid_by_name, amount_cents, can_pay },
  can_ack, can_respond, can_toggle_tasks, can_complete,
  progress_percent, status_label, status_variant, stepper_variant: 'short'|'payment'|'expired',
  stepper_steps: [{ key, state: 'done'|'pending'|'muted' }] }
```
All derived values come from `update_state` (Appendix C1). The screen never recomputes rules.

### 7.3 `EventDetails / Content` card (74:1224)
White card, radius 16, padding 16, gap 16, shadow, left 16, width 370:
1. **`Author / Header`** (90:282): `Author / Avatar` = 40 × 40 **grey circle with initials** (OD-15; background `#D9D9D9`, initials 600 14 `#42474D`), `Author / Name` (600 18/18 `#05354D`), `Author / Role` (400 12 `#72787D`), then `Author / Divider` (1 px).
2. **`EventDetails / Body`** (74:1230): 400 14/1.5 `#05354D`; render the plain-text markup (blank line = paragraph, `• ` bullets as a disc list with 21 px indent, `**bold**`).
3. **`EventDetails / Metadata`** (90:358): wrapping row (gap 8/12) of chips (`#F3F4F2`, radius 6, padding `2px 6px`, gap 4; text 600 12/18 `#72787D`; 12.5 px icons): **date** (`MMMM d`), **time** (`h:mm a – h:mm a`, only if present), **location** (only if present).
4. Divider (74:1247).
5. **`DeadlineNotice`** (74:1248) — **only if the update has a deadline** (otherwise the whole section is absent): left calendar-clock icon (40) + "Response Deadline" (400 12 `#72787D`) over the date `MMMM d, yyyy` (600 14 `#05354D`); right red countdown pill (`#C94C4C`, radius 9999, padding `4px 8px`, 600 13 white) with the U-10 text. **`DeadlineNotice missed`** (90:414) when the deadline has passed: red icon, **`Missed Deadline`** (600 14 `#C94C4C`), `Due: MMMM d, yyyy` (400 12 `#72787D`), **no pill**.

### 7.4 Acknowledgement block
- **`AcknowledgementAction`** (65:1028 / 90:434): centred button — `#05354D`, radius 8, padding `12px 10px`, gap 6, width 200, label **`Acknowledge`** (600 16 white) + thumbs-up icon 16, drop shadow `2px 2px 2px rgba(5,53,77,.35)` and the blurred 1 px ring beneath as in Figma. Shown **only until I acknowledge**. One tap = acknowledged: optimistic, no dialog, **cannot be undone**. Works on expired updates too (late acknowledgement). After my acknowledgement the button collapses away (Stage 9).
- **`AcknowledgementNotice`** (below it, centred, 13 px, 18 line-height) with the exact variants of U-04: `Waiting` (74:1186: grey info icon 14×17 + `Waiting for both parent’s acknowledgment.`, no link), `Waiting for 1` (65:1037: icon + `Waiting for the other parent’s acknowledgment.` + underlined `See Details` on a second line) and `Confirmed` (226:656: green `#27845B` check-badge icon 16.5×21.75 + `Both parents have acknowledged this update.` + `See Details`). Text colour `#72787D` (grey variants) / `#27845B` (confirmed). **`See Details`** (and the whole notice text for those two variants) opens the popup.
- **`AcknowledgementDetails`** (65:1061): white card radius 16, padding 16, gap 20, centred on the 40 % dim; small red close icon (10 × 10, `#C94C4C`) top-right; two rows (gap 8): `Blessing (You)` or `Vime (You)` / the other parent's name — left 400 14 `#05354D`, right the acknowledgement time `h:mm a, MMM d` (400 14 `#72787D`) or `Pending` with a small clock icon when not yet acknowledged. Close on the X, outside tap or Android Back. No actions inside. It is an overlay on the detail screen, never a new screen.

### 7.5 To-Do list (Task layout) — `TodoList` (90:501)
White card, radius 16, padding 16, gap 8: title **`To-Do List`** (600 16 `#05354D`), divider, rows `TodoItem` (space-between): left a 20 × 20 checkbox + item text (400 14/1.5 `#72787D`); right the ticked-by label (400 13 `#72787D`): **`(You)`**, or `Blessing`/`Vime`, or empty (OD-09). Checkbox states: empty; **ticked by me** (dark `#05354D` fill, white check); **ticked by the other parent** (lighter blue-grey fill with check, **not tappable by me**). Below the card: **`TodoList / VisibilityHint`** (90:580) — **`Both parents can see this selection.`** (400 13 `#72787D`, centred).
Rules (server-enforced; UI mirrors `can_toggle`): need my acknowledgement first (U-03 before that); tick = either parent; untick = only the person who ticked; locked after payment/completion/expiry; optimistic with rollback.

### 7.6 Participation — `ParticipationResponses` (74:1328)
White card, radius 16, padding 16, gap 20. Question **`Is your kid interested?`** (600 16 `#05354D`). Two rows (gap 8, divider `Parents / Divider` between): left identity — name (400 14 `#05354D`; `Blessing (You)`/`Vime (You)` for me) and `Logged MMM d, h:mm a` (400 12 `#72787D`, only once answered); right:
- **My row:** `ResponseOptions` (74:1273) toggle — track `#D9D9D9` (radius 60, padding 2), options `ResponseOption / Yes` (≈ 34 wide) and `ResponseOption / No` (≈ 44 wide, label 600 12), selected option = pill `#05354D` (radius 22, padding `4px 12px`, white 600 12, soft shadow), unselected label 400 12 `#05354D`. Tap an option to select/change. Allowed after I acknowledge, until expiry or payment (OD-07).
- **Other parent's row:** read-only single pill (`rgba(5,53,77,.4)`, height 30, radius 22, white 600 12, shadow `1px 1px 4px rgba(0,0,0,.1)`) showing `Yes` or `No` (`ResponseOption / No`-style); or `Pending` + clock (U-05).
- **`ResponseConflictNotice`** (74:1347) — visible only when both answered and they **differ** (and the update is not expired): `rgba(201,76,76,.10)` background, radius 12, padding 16, shadow; title **`Decisions Differ`** (700 14 `#C94C4C`); paragraph (400 13/1.5 `#05354D`): "Both parents must agree on the same response by **{deadline date, MMMM d}**. If no agreement is reached, it will be considered **“Not Interested”**, and the child will not be eligible to participate." If the update has no deadline, say "by the end of {event date, MMMM d}".
- After expiry with a conflict/incomplete pair the **Expired layout** shows the exact owner line (OD-07, U-08).

### 7.7 Payment — `PaymentAction` (80:1447)
Centred button, width 200, `#05354D`, radius 8, padding `16px 10px`, gap 12: padlock icon (15 × 20) + **`Pay now`** (500 16 white) + ` $2.50` (600 16 white); shadow `2px 2px 2px rgba(5,53,77,.35)` and ring beneath. **Locked look** (padlock, `opacity .6`, inert) until `can_pay` (both acknowledged + both **Yes** + all required to-dos ticked); the padlock icon swaps to an open/hidden state with a short animation when it unlocks. Tap → **Paid immediately** (no checkout), optimistic; then the button is replaced by the green text line of U-07 (`Vime paid $2.50` / `You paid $2.50`, node 228:669). Irreversible; blocks duplicates; locks participation and checklist; either parent may pay once. If participation was agreed Not Interested, the payment section is not shown (waived).

### 7.8 The fixed bottom card — `ProgressStepper` + `CompletionPanel`
Pinned **above the BottomBar** (12 px gap), width 370, white, radius 16, padding 16, gap 16, shadow `1px 1px 3px rgba(0,0,0,.10)`. **Hidden until I acknowledge**, then **slides in from the bottom** (Stage 9) and stays for the life of the update, even when expired (OD-11). The scrolling content gets bottom padding equal to this card + the BottomBar.
- **Steps** (display-only, never tappable): each step is an 8 × 8 indicator over a 12 px label (width ≈ 76), joined by 55 × 25 connectors. `done` = filled green `#27845B` dot + label 600 `#27845B` + green connector after it; `pending` = hollow dot + label 400 `#72787D` + grey connector; `muted` = `opacity .4` (U-06).
- **Variants** (server field `stepper_variant`): `short` = Acknowledge → Complete (228:710); `payment` = Acknowledge → Payment → Complete (86:58/74:1366); `expired` = Expired (red hollow dot, label 600 `#C94C4C`) — long 138 px grey connector — Acknowledge (80:1503; green when both acknowledged, U-17). **No To-Do step anywhere.** Step state: *Acknowledge* done when **both** acknowledged; *Payment* done when paid; *Complete* done when completed.
- **Completion row** (`CompletionControl` 90:596 + `CompletionPanel / Divider`): hidden until `can_complete` (never on expired). Then it **slides up** into the top of the card: label **`Mark as complete`** (600 16 `#05354D`) on the left and the `StatusControls` toggle on the right (162:127), then a divider, then the steps. Tapping the toggle runs the transition **Toggle → StatusIcon (check) → `StatusIcon / completed`** (green 20 × 20 circle with white check, container 44 × 20, thumb at the right), the label cross-fades to **`Completed`** in `#27845B`, and it is **final** for both parents (no undo). Optimistic with rollback.
- When the update completes, the checklist, participation and payment sections become read-only; the card's steps show all done.

### 7.9 Expired layout (65:732)
Content card (Author, Body, Metadata, **`DeadlineNotice missed`** only if a deadline exists) → conflict line if applicable (U-08) → **`AcknowledgementAction`** (until I acknowledge) → `AcknowledgementNotice` → (after my acknowledgement) the fixed `ProgressStepper / Expired` card. **Removed completely:** To-Do list, participation, payment, completion. The only possible action is late acknowledgement; the stepper stays **Expired** even when both have acknowledged.

### 7.10 Live behaviour
- All mutations are optimistic with the shared helper (Stage 4.9); on error: rollback, shake, toast (U-09).
- Realtime: when the other parent acts, the notice, answers, ticks, payment line, stepper and completion row update in place with the standard crossfades; scroll position is untouched. If the update expires while the screen is open (deadline/midnight/alert), the layout switches to Expired with a crossfade.
- The card in the originating list updates its label, percentage and position as soon as the detail changes (shared cache).

### Stage 7 checklist (use the C4 fixtures; screenshot each at 402 × 874 into `docs/qa/stage7/`)
- [ ] Normal layout with payment (F21 Popcorn Day: Pending Task → tick the remaining to-do → payment unlocks → pay → completion row slides up → complete).
- [ ] Task layout (F17 Science Experiment Day), ack-only (F25 Reading Buddies), decision-only (F19/F22), conflict notice (F19 before deadline), pay-ready (F24), paid-not-completed (F26), agreed-No completed (F12), completed with payment (F05/F06).
- [ ] Expired layout for F07, F08 (conflict line), F09, F10 (incomplete answers).
- [ ] Two browser sessions (Blessing and Vime) — acknowledgements, answers, ticks, payment and completion appear live on the other; neither can untick the other's item or revoke the other's acknowledgement (try it through the console too — the server must refuse).
- [ ] Payment/completion cannot be done early, twice, or after expiry (also try direct RPC calls).
- [ ] Stepper hidden before my acknowledgement, slides in after it, never has a To-Do step; Expired variant stays Expired.
- [ ] Percent and label on the card always equal those on the detail screen.
- [ ] Alert-day rule: with the demo alert active, an update dated today opens in the Expired layout.


---

## STAGE 8 — SCHOOL CLOSURE ALERT (EXPANDED + COMPACT)

**Goal:** `SchoolClosureAlert` (195:160) working end-to-end per OD-13: server-driven, per-parent, daily, with the alert-day expiry of event cards.

### 8.1 Server behaviour (verify what Stage 2 built)
- `get_active_alert(p_tz)` → for the device's **local today**: the active alert row (for `recurrence = 'demo_daily'` its `occurrence_date` is today; for a normal alert it is active while now ∈ [`starts_at`, least(`ends_at`, `expires_at`)] and `occurrence_date` is its start day). Returns `title`, `alert_label`, `message` with `{date}` replaced by the local date formatted `MMM d, yyyy` (`to_char(d,'Mon FMDD, YYYY')`), `closes_facility`, `occurrence_date`, `acknowledged_by_me`.
- `acknowledge_alert(p_tz, p_alert_id)` inserts one row per (alert, parent, `occurrence_date`) — idempotent, own parent only. **Completely separate** from `update_acknowledgements`: acknowledging the alert never acknowledges any update, and acknowledging a related update never acknowledges the alert.
- Alert-day expiry (OD-13): while an active alert has `closes_facility = true`, `update_state` treats every update whose `event_date` falls on the alert's local day(s) as `expired`. An unacknowledged alert still expires by date; an expired alert disappears everywhere.
- Realtime: subscribe to `emergency_alert_acknowledgements` (own rows) so a second tab of the same parent stays consistent.

### 8.2 `AlertHost` (mounted once inside the signed-in shell)
State machine: `hidden → expanded → compact → expanded → compact …`
- On login success, app start, tab `visibilitychange`, and local-midnight rollover: call `get_active_alert`.
  - none → `hidden`;
  - exists and **not** acknowledged → **`expanded`** immediately (this is "first open since the alert came in");
  - exists and acknowledged → **`compact`**.
- Reloading the page without acknowledging shows `expanded` again; after acknowledging, `compact` persists across reloads for the rest of that local day (state comes from the server).
- `compact` → tap → `expanded`; in that case **"I Acknowledge" only closes it** (no new server write because it is already acknowledged).
- Never rendered on `LoginScreen`. On logout everything resets. If more than one alert is returned (out of scope), use the newest and `console.warn`.

### 8.3 `Expanded` (popup, node 195:159)
Centred horizontally and vertically in the viewport on the 40 % dim; width 370 (max 100 % − 32), background `#F8C4C4`, border `2px #C94C4C`, radius 16, padding 16, gap per Figma.
- **Header** (gap 10): 40 × 40 exclamation-circle icon (`#C94C4C`) + block: **`SCHOOL CLOSED`** (700 22 `#C94C4C`) over the subtitle **`{alert_label}`** (700 12 `#C94C4C`).
- **Body** (400 14, black, line-height 1.5): the server message; bold the phrase `is closed today ({date})` (U-16). Max-height 70 dvh with internal scroll if ever needed.
- **Action:** button **`I Acknowledge`** (`#C94C4C`, radius 8, padding `6px 16px`, 600 14 white); alignment exactly as Figma.
- **Dismissal rules:** only the button closes it. Outside tap, Escape and Android Back are ignored (history guard). `role="alertdialog"`, `aria-modal="true"`, focus trapped, initial focus on the button, background content `inert`.
- Press **I Acknowledge** → optimistic: popup morphs into the Compact bar (shared-element animation, Stage 9) → `acknowledge_alert`; on error roll back to `expanded` + U-09 toast.

### 8.4 `Compact` (node 195:158)
Full-width bar (max 402), background `#F8C4C4`, padding `8px 16px`, space-between: left 20 px icon + **`SCHOOL CLOSED - {alert_label}`** (700 12 `#C94C4C`); right **`See Details`** (`DetailsLink` 195:155: 400 12 `#C94C4C`, underlined). The **whole bar** is one button → `expanded`.
- **Placement:** on Calendar, Updates and More it sits **directly below `AppHeader`** (z-index 45) and pushes the rest of the screen down by its height via `--alert-h` (animated 0 → 36 px). On **event-detail screens** it sits **at the very top, above `EventHeader`**, pushing the detail header and content down; when navigating list ↔ detail the bar re-positions smoothly (Stage 9) instead of popping.
- Stays for the whole local day (until midnight device time) once acknowledged.

### 8.5 Checks that matter
- Calendar and Updates regions use `--alert-h` for all offsets (nothing overlaps; the list's visible height shrinks accordingly).
- Event cards dated **today** show the expired style and `Missed Deadline` while the alert is active (server-driven); their detail opens the Expired layout. Cards on other days are unaffected.
- Both parents see the Expanded popup independently on their first open of each day.

### Stage 8 checklist
- [ ] Fresh login (either parent, same day) → Expanded popup in the centre with 40 % dim; **outside tap, Back and Esc do nothing**.
- [ ] "I Acknowledge" → Compact bar under `AppHeader` on Calendar/Updates/More; reload keeps Compact; other parent still sees Expanded on their own first open.
- [ ] Compact → tap → Expanded → "I Acknowledge" closes without error; only one acknowledgement row exists per parent per day (query the table).
- [ ] On a detail screen the Compact bar is above the detail header.
- [ ] Acknowledging the alert does not acknowledge any update; acknowledging an update does not acknowledge the alert (query both tables).
- [ ] Changing the device date (or waiting for midnight) produces a new Expanded alert with the new date in the message; the old day's alert is gone.
- [ ] Message text and subtitle match OD-13 exactly (`Snow Day Alert`; date format `MMM d, yyyy`).
- [ ] No other alert rows exist; no emergency data hard-coded in React.

---

## STAGE 9 — MOTION SYSTEM AND MICRO-ANIMATIONS

**Goal (owner):** *every transition glides; micro-animations everywhere.* This is a specification, not a suggestion — implement every row. Put tokens and shared variants in `src/lib/motion.ts` (+ matching CSS variables). Library: `framer-motion` (layout animations, `AnimatePresence`, springs, drag).

### 9.1 Tokens
| Token | Value |
|---|---|
| `--dur-instant` | 90 ms |
| `--dur-fast` | 140 ms |
| `--dur-base` | 220 ms |
| `--dur-slow` | 320 ms |
| `--dur-screen` | 340 ms |
| `--dur-sheet` | 420 ms |
| `--dur-progress` | 600 ms |
| `--ease-glide` | `cubic-bezier(0.22, 1, 0.36, 1)` (default for anything entering/moving) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` (scroll-to, symmetric moves) |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` (leaving, 60 % of the enter duration) |
| `--ease-pop` | `cubic-bezier(0.34, 1.56, 0.64, 1)` (check/confirm pops) |
| spring `snap` | `{ type:'spring', stiffness: 420, damping: 36, mass: 1 }` (drag release, pill slides) |
| spring `soft` | `{ type:'spring', stiffness: 260, damping: 30, mass: 1 }` (panel height, shared-element morphs) |

Rules: animate only `transform` and `opacity` (plus the calendar panel `height` with the fallback in 5.1 and the few height-collapse rows below); `will-change` only while animating; never animate `box-shadow` blur — fade a pseudo-element instead; exits are ~60 % of enter time; interruptible (re-targeting mid-animation never jumps).

### 9.2 The full animation list
**Screens and navigation**
1. **Login → app:** login card fades + lifts 8 px (220 ms); the shell fades in (300 ms); `AppHeader`, calendar panel and the first ≤ 8 cards stagger in (`translateY 12 → 0`, opacity, 30 ms steps, 320 ms each).
2. **Logout:** reverse of 1 (shell fades out 220 ms, Login fades in 300 ms).
3. **Tab switch:** incoming tab `translateX ±24 → 0` (direction from tab index Calendar 0 / Updates 1 / More 2) + opacity 0 → 1, 260 ms glide; outgoing fades to 0 in 140 ms. No layout flash; preserved scroll offsets.
4. **Open detail (push):** detail layer slides from `translateX 100% → 0` (340 ms glide) while the tab beneath shifts `−20 %` and dims to `brightness .92`. **Back (pop):** exact reverse (280 ms, exit easing). Detail content sections reveal with a 25 ms stagger (`translateY 10 → 0`, opacity) after the slide.
5. **BottomNavigation:** active pill grows/shrinks with a layout spring (`snap`); the new label fades in after 60 ms; the old label fades out in 90 ms; icons crossfade 120 ms; icon scale 1 → 1.08 → 1 on select (180 ms pop).

**Press feedback (every tappable)**
6. Buttons `scale .97` (90 ms in / 160 ms out); cards `.985`; filter chips `.96`; nav icons `.92`; checkbox/toggle hit areas `.9`. Opacity dips never below .85.

**Calendar**
7. **Month/week paging:** old page and new page slide together (`translateX ∓100 %`, 300 ms glide) and follow the finger during the drag; release uses `snap`; at bounds a rubber-band (resistance .35) returns with `snap`.
8. **Selected day:** the navy circle scales `.8 → 1` (160 ms pop) and fades colour 200 ms; the previous selection fades back 160 ms; the today ring fades 160 ms.
9. **Dots:** appear with `scale 0 → 1` (140 ms pop, 20 ms stagger) when a page's markers arrive.
10. **Month heading:** crossfade + `translateY ±6` (180 ms) when the month changes. **Today Button:** `opacity 0 → 1` + `scale .9 → 1` (180 ms glide); exit 120 ms.
11. **Month ↔ Week:** panel height follows `soft` spring (≈ 320 ms); grid fades out while the week strip fades in with a 60 ms overlap (200 ms); the legend handle fades in 160 ms; during handle drag the height tracks the finger 1:1 with resistance past the limits.
12. **Programmatic list scroll** (date tap, Today, PaginationHint, sync): custom rAF scroller, 520 ms `ease-in-out`, cancelled instantly by any touch; a target card flash (2 px `#05354D` outline, fade 900 ms) for hint jumps. Never use the browser's `behavior: 'smooth'` (inconsistent on Android).

**Updates**
13. **Filter select:** chips reorder with a FLIP/layout spring (`snap`, ≈ 280 ms); active colours crossfade 160 ms; the row scrolls back to the start (260 ms).
14. **Search:** focus ring (`border-color → #05354D`) 160 ms; result list crossfades (180 ms) while heights settle; the no-result component fades in with `translateY 8 → 0` (200 ms).
15. **Cards leaving a filter:** height collapse 240 ms + fade 160 ms. **Hint appearing/disappearing:** fade + `translateY 6` 200 ms; when the gate lifts, new sections append with no animation (avoid jank) but the hint fades out.

**EventCard**
16. **Progress:** fill width tweens over `--dur-progress` (glide); the status tag moves with the fill end in the same motion; the percentage number counts up/down over the same time; tag text crossfades (160 ms); variant colour changes (navy → green / red) crossfade 300 ms.

**Event details**
17. **Acknowledge:** press `.97`; on success the button's height collapses to 0 with fade (240 ms), the notice text swaps with a 180 ms crossfade, its icon pops (`.6 → 1.1 → 1`, 280 ms); the **ProgressStepper card slides in from the bottom** (`translateY 100% → 0`, opacity, 420 ms glide) and the scroll area's bottom padding eases to make room.
18. **Notice → Confirmed:** colour fades grey → green (220 ms) with the icon pop.
19. **AcknowledgementDetails:** dim fades in 180 ms; card `scale .94 → 1` + opacity (220 ms glide); exit 160 ms.
20. **Checkbox:** check mark draws (stroke-dashoffset, 180 ms), fill colour 120 ms, box pops `.9 → 1.05 → 1`; the ticked-by label fades and slides 6 px (160 ms); un-tick reverses in 120 ms.
21. **Participation toggle:** the selected pill slides between Yes/No with `snap`; label colours crossfade 120 ms; the **other parent's pill** updates with a 180 ms crossfade; the `ResponseConflictNotice` expands (height + opacity, 260 ms) and collapses in 200 ms.
22. **Payment:** when it unlocks the padlock "opens" (shackle rotate/translate SVG animation, 280 ms) and opacity `.6 → 1` (200 ms); on pay the button fades out (140 ms) and the green `… paid $…` line fades in with `translateY 6 → 0` (220 ms).
23. **Completion row:** the fixed card grows upward (height `soft` spring ≈ 360 ms) while the row slides `translateY 16 → 0` with fade; the toggle thumb slides 220 ms `snap`; track and icon fade to `#27845B` (200 ms) with a check pop; label crossfade `Mark as complete → Completed` 160 ms.
24. **Layout switch to Expired** (when something expires while open): 200 ms crossfade of the changed sections.

**Alert**
25. **Expanded in:** dim 200 ms; card `scale .94 → 1`, `translateY 12 → 0`, opacity (240 ms glide). **Acknowledge:** the card morphs into the Compact bar as a shared element (≈ 380 ms `soft`), dim fades 200 ms, the bar's `--alert-h` slot eases open (280 ms) so the screen content glides down instead of jumping. **Compact → Expanded:** exact reverse. **Re-positioning** between list screens (below header) and detail screens (above header): the bar slides out upward/downward with 220 ms while the new instance slides in.

**Feedback and forms**
26. **Error:** the failed control shakes (`translateX [0,−6,6,−4,4,0]`, 320 ms); the toast rises from the bottom (`translateY 16 → 0`, 220 ms) and leaves in 180 ms after 3 s.
27. **Login:** eye icon fades/scales in (160 ms) when the first character is typed; password/text swap crossfades the icon (120 ms); `Invalid Credentials` expands (height + opacity 180 ms) with a field shake; the Login button's enabled/disabled opacity eases 160 ms; focus borders animate 160 ms.
28. **Lists first paint:** cards of the initially visible screen stagger as in item 1; **no** per-item animation while scrolling (performance).

### 9.3 Reduced motion
`@media (prefers-reduced-motion: reduce)` (and a `useReducedMotion()` guard): replace slides, scales, springs, shakes, pops and count-ups with 100 ms opacity crossfades (no shared-element morphs, no parallax); everything else works unchanged.

### 9.4 Performance gates
Use Chrome DevTools Performance with **4× CPU slowdown** and the Android device emulation: swipes, collapse/expand, tab switches, detail push/pop must hold ≥ 55 fps with ≈ 280 updates loaded; no long task > 50 ms during animations. If panel height animation fails the gate use the transform fallback in 5.1.

### Stage 9 checklist
- [ ] Every numbered row 1–28 implemented (list the file/component for each in the report).
- [ ] Tokens centralised; no ad-hoc durations/easings in components (lint rule or grep proves it).
- [ ] Reduced-motion mode verified.
- [ ] Performance gates met (attach the trace summary).
- [ ] Screen recordings (or frame sequences) for: login → calendar, tab switch, month/week collapse + handle expand, detail push/pop, acknowledge + stepper slide-in, payment unlock + pay, completion, alert expand → compact → expand.

---

## STAGE 10 — TESTS, QA, SECURITY REVIEW, DOCUMENTATION, FINAL ACCEPTANCE

**Goal:** prove the rules, prove the UI against Figma, prove security, and leave the owner with documentation they can follow.

### 10.1 Automated tests
- **SQL tests** (`supabase/tests/`): every row of Appendix C1's scenario table (S01–S34) against `update_state`/RPCs for both parents; immutability; impersonation; gate maths; generator idempotency; recurrence helpers; "next-year generation creates no duplicates and leaves 2026–2027 rows, acknowledgements and completions untouched" (create a throw-away `2027-2028` draft year in a transaction and roll back).
- **Unit tests (Vitest):** `time.ts` (formats, week start, month clamping, midnight rollover), calendar grid builder (5- and 6-row months, Sunday-first, out-of-month days), sync reducer (source tagging, no loops), gate display helpers, `EventStatus` position clamping, swipe/drag threshold logic, filter-order logic.
- **Integration tests:** two authenticated parent clients exercise every mutation in the same order as the owner's flows (OD-08) and assert both views stay identical.
- **E2E (Playwright):** Chromium with Android emulation (Pixel-class 412 × 915, custom 402 × 874, narrow 360 × 800) and **two browser contexts** (Blessing and Vime) covering every item in 10.3.

### 10.2 Visual QA
For each Figma screen/state, save a screenshot pair (Figma `get_screenshot` vs the running app, same size) in `docs/qa/final/` and record deviations. States: Login (empty, filled, error, eye on/off), Month (today, selected other day, Today Button visible), Week (handle visible), Updates (default, filter selected, search, no results, hint visible), Payment details (each notice variant, conflict, locked/unlocked pay, paid), Task details (unchecked, mine, other's, completed), Expired details, AcknowledgementDetails, More, Logout dialog, Alert Expanded/Compact, EventCard variants.

### 10.3 Acceptance scenarios (all must pass; the report lists each with evidence)
**Academic-year data**
- Current academic year loads; dates correct; every board date equals the official elementary PDF; recurring occasions land on the verified dates (Appendix C5).
- Running the generator again creates **0** new rows; a draft 2027-2028 year generates without touching 2026-2027 rows or any parent state.
**Parent collaboration**
- Both parents see identical updates; acknowledgements independent; both required; decisions independent; conflict at deadline resolves to Not Interested with the exact line; task ticks shared and attributed; the other parent's tick cannot be undone (server refuses); payment shared, once, irreversible; completion only after every condition and only once.
**Update lifecycle (without versions/cancellations)**
- New (0 %), partially done, pending completion, paid, completed, overdue/expired, missed deadline, pending acknowledgement, pending task — all appear correctly on cards, filters and details.
**Calendar and search**
- Month, Week, month navigation, week navigation, date navigation, scroll-triggered shrink, handle expand only, every date present, weekend and out-of-year rows, search inside a filter, empty search, all seven filters.
**15-day limit**
- Vime gated (cap 2026-12-31), Blessing not; hint text exact; tap scrolls to the oldest unacknowledged update; acknowledging all removes the cap; calendar dates beyond the cap inert; counts/filters/search never reveal hidden updates.
**Alert**
- Expanded popup first, compact after acknowledgement, independent per parent, separate from update acknowledgements, expires with the day, message contains the real date, today's cards become expired.
**Security**
- RLS holds (try another student's id, direct table writes, forged `p_tz`, an unauthenticated call, the other parent's id); no service-role key or password in the bundle/git history; `npm audit` has no high/critical production findings; `get_advisors` has no security errors; Edge Function lock-out works.

### 10.4 Documentation deliverables
- `README.md` — what Skool is; requirements; `.env.example` explanation; install/run/test/build commands; how to seed (`npm run seed`) and reset; deploying the Edge Function; how to open on Android Chrome; the **demo-credentials warning**; the statement that activity data is fictional.
- `docs/INVENTORY.md`, `docs/FIGMA_INVENTORY.md` (from Stage 1, final).
- `docs/DEMO_DATA.md` — what is real (board dates, verified observances) vs fictional; how history is seeded per parent; how to reset the demo.
- `docs/ADD_NEW_ACADEMIC_YEAR.md` — numbered plain-language steps: create the year (`create_next_academic_year`), enter and **verify** the board calendar for that year (no copying forward), run the generator, check the report of unverified/skipped items, spot-check dates, mark the year current.
- `docs/INTEGRATIONS_REQUIRING_OFFICIAL_SOURCES.md` — Appendix C7 expanded.
- `docs/DECISIONS.md` — OD-01…OD-20 and every U-item with the owner's final answer.
- `docs/SECURITY.md` — RLS model, auth flow, what was hardened, what the owner must still switch off/on in the Supabase dashboard.
- `docs/DEMO_SCRIPT.md` — a 10-minute click-by-click demo for the owner (below).

### 10.5 Owner demo script (write it into `docs/DEMO_SCRIPT.md` and run it yourself first)
1. Log in as Student ID `1234` / `dad` → alert popup → acknowledge → Calendar (today selected).
2. Swipe months; tap a date; scroll the list; Today Button; scroll down (Month → Week); pull the handle (→ Month).
3. Updates tab: filters, search ("Field"), the hint (log in as `mom` to see it), tap the hint.
4. As `dad`, open "Skating Trip" (Dec 8): it is already acknowledged, answered Yes by both, and all to-dos are ticked — press **Pay now**, then slide **Mark as complete**.
5. Open "Popcorn Day" (Dec 2) as `dad` in one window and as `mom` in a second window: tick the remaining to-do as `mom` and watch Payment unlock live on `dad`'s screen; then pay and complete from either window.
6. Open an expired update ("Halloween Costume Day", Oct 30) and read the conflict line.
7. More → Logout.

### Stage 10 checklist (final)
- [ ] All SQL, unit, integration and E2E tests pass (paste the summary).
- [ ] Every acceptance scenario above ✅ with evidence.
- [ ] Visual QA pairs saved; every deviation from Figma listed with node ID and reason (expected: eye icon, three new labels, popups' dim, logout dialog, toast, inert-state looks, hidden-handle logic).
- [ ] All documents in 10.4 exist and are accurate; the `README` setup works on a clean checkout.
- [ ] Final report lists every OWNER-UNCONFIRMED default (U-01…U-22) used and every open question.


---

# PART C — APPENDICES

## APPENDIX C1 — BUSINESS RULES (pseudo-code) AND SCENARIO TABLE

Inputs for one update `U`, one viewing parent `P`, device zone `TZ`. `now_local = now() AT TIME ZONE TZ`; `today = now_local::date`. "Other" = the co-parent. All "times" are wall-clock local values.

```
-- ---------- time ----------
event_end_ts   = U.event_date + COALESCE(U.end_time, TIME '23:59:59.999')
deadline_ts    = CASE WHEN U.deadline_date IS NOT NULL
                      THEN U.deadline_date + COALESCE(U.deadline_time, TIME '23:59:59.999') END
alert_day      = EXISTS (active alert A WHERE A.closes_facility
                         AND U.event_date covers A's local day(s))          -- demo_daily: U.event_date = today
expired        = NOT completed AND ( alert_day
                                  OR (deadline_ts IS NOT NULL AND now_local > deadline_ts)
                                  OR (deadline_ts IS NULL     AND today     > U.event_date) )
                 -- a completed update is never reported as expired
is_past        = U.event_date < today                                         -- used by the 15-day gate

-- ---------- acknowledgements ----------
my_acked  = EXISTS ack(U,P);  other_acked = EXISTS ack(U,other)
ack_count = my_acked + other_acked;  all_acked = ack_count = 2

-- ---------- participation ----------
part_applicable = U.requires_parent_decision
mine, other     = decisions (nullable)
both_answered   = mine IS NOT NULL AND other IS NOT NULL
agree           = both_answered AND mine = other
agreed_yes      = agree AND mine = 'interested'
agreed_no       = agree AND mine = 'not_interested'
conflict_visible= part_applicable AND both_answered AND NOT agree AND NOT expired
final_conflict  = part_applicable AND expired AND NOT completed AND NOT agree      -- differ OR incomplete
waived          = part_applicable AND agreed_no                                    -- OD-07

-- ---------- tasks / payment / completion ----------
todo_applicable = EXISTS required task AND NOT waived
todo_done       = NOT todo_applicable OR every required task has a task_completion
pay_applicable  = U.requires_payment AND NOT waived
paid            = EXISTS payment_confirmation(U)
completed       = EXISTS update_completion(U)

-- ---------- permissions (server enforces; UI mirrors) ----------
can_ack          = NOT my_acked
can_respond      = part_applicable AND my_acked AND NOT expired AND NOT paid AND NOT completed
can_toggle_tasks = todo_applicable AND my_acked AND NOT expired AND NOT paid AND NOT completed
can_pay          = pay_applicable AND NOT paid AND NOT expired AND NOT completed
                   AND all_acked AND (NOT part_applicable OR agreed_yes) AND todo_done
can_complete     = NOT completed AND NOT expired AND all_acked
                   AND (NOT part_applicable OR agree)
                   AND todo_done AND (NOT pay_applicable OR paid)
-- untick: only if task_completion.completed_by = P AND task toggles allowed (same conditions as can_toggle_tasks)

-- ---------- progress ----------
IF expired:                                   -- OD-10: only acknowledgements count
   total = 2 ; done = ack_count
ELSE
   total = 2 + todo_applicable + part_applicable + pay_applicable + 1      -- +1 = "Mark as complete"
   done  = ack_count
         + (todo_applicable AND todo_done)
         + (part_applicable AND agree)
         + (pay_applicable   AND paid)
         + completed
progress_percent = ROUND(100.0 * done / total)

-- ---------- label and variant (first match wins) ----------
IF completed                                  → 'Completed'               , variant 'completed'
ELIF expired                                  → 'Missed Deadline'         , variant 'expired'
ELIF NOT all_acked                            → 'Pending Acknowledgement' , variant (progress_percent = 0 ? 'not_started' : 'in_progress')
ELIF todo_applicable AND NOT todo_done        → 'Pending Task'            , 'in_progress'
ELIF part_applicable AND NOT agree            → 'Pending Response'        , 'in_progress'
ELIF pay_applicable AND NOT paid              → 'Pending Payment'         , 'in_progress'
ELSE                                          → 'Pending Completion'      , 'in_progress'

layout          = (expired AND NOT completed) ? 'expired' : 'normal'
stepper_variant = layout = 'expired' ? 'expired' : (U.requires_payment ? 'payment' : 'short')
stepper step states:
   short   : Acknowledge = all_acked ? done : pending ; Complete = completed ? done : pending
   payment : Acknowledge, Payment (= paid ? done : (waived ? muted : pending)), Complete
   expired : Expired = pending(red, fixed) ; Acknowledge = all_acked ? done : pending

-- ---------- filters ----------
completed               = completed
includes_payment        = U.requires_payment
pending_acknowledgement = NOT all_acked
pending_task            = todo_applicable AND NOT todo_done AND NOT expired AND NOT completed
not_completed           = NOT completed
missed_deadline         = expired AND NOT completed

-- ---------- 15-day gate (OD-12), per parent P ----------
gate_active  = EXISTS (U2 WHERE U2.event_date < today AND NOT my_acked(U2))
anchor       = COALESCE( MAX(U2.event_date) FROM updates P has acknowledged , DATE '2026-09-08' )
cap_date     = anchor + 15 days
visible(U)   = NOT gate_active OR U.event_date <= cap_date
oldest_unacked = MIN (event_date, start_time nulls first) over past updates P has not acknowledged
```
Mutation rules in one line each: **ack** → insert own row if missing (allowed after expiry); **respond** → `can_respond`; **tick/untick** → `can_toggle_tasks` (+ own-tick rule); **pay** → `can_pay`; **complete** → `can_complete`. Violations raise `SK002` (expired), `SK003` (locked by payment/completion), `SK004` (own acknowledgement missing), `SK005` (hidden by gate), `SK006` (other invalid state), `SK001` (not allowed for this parent).

### Scenario table (each must be an automated SQL test; "ack" = both parents unless stated)
| # | Setup | Expected |
|---|---|---|
| S01 | Ack-only, nobody acknowledged | `Pending Acknowledgement`, 0 %, `not_started`, both `can_ack` |
| S02 | Ack-only, only me acknowledged | `Pending Acknowledgement`, 33 %, `in_progress` |
| S03 | Ack-only, both acknowledged | `Pending Completion`, 67 %, `can_complete` |
| S04 | Ack-only, completed (then its date passes) | `Completed`, 100 %, layout stays `normal`, read-only |
| S05 | Expired ack-only, nobody acknowledged | `Missed Deadline`, 0 %, layout `expired`, stepper `expired` |
| S06 | Expired, one acknowledged | `Missed Deadline`, 50 % |
| S07 | Expired, both acknowledged | `Missed Deadline`, 100 % (red), still layout `expired` |
| S08 | To-Do (3), both acknowledged, 0 ticked | `Pending Task`, 50 % |
| S09 | To-Do (3), all ticked | `Pending Completion`, 75 %, `can_complete` |
| S10 | To-Do, only I acknowledged, all ticked | `Pending Acknowledgement`, 50 % |
| S11 | Tick attempted before my acknowledgement | refused `SK004` |
| S12 | Untick the other parent's tick | refused `SK001`; untick my own before completion OK; after completion refused `SK003` |
| S13 | Decision, both ack, mine Yes, other unanswered | `Pending Response`, 50 % |
| S14 | Decision, both Yes | `Pending Completion`, 75 % |
| S15 | Decision, Yes vs No before deadline | `conflict_visible`, `Pending Response`, `can_complete = false` |
| S16 | Decision, both No | `waived`, `Pending Completion`, 75 %, `can_complete` |
| S17 | Decision + payment, both Yes, no to-dos | `Pending Payment`, 60 %, `can_pay` |
| S18 | Decision + payment + to-dos (2), both Yes, 1 of 2 ticked | `Pending Task`, 50 %, `can_pay = false` |
| S19 | Same, all ticked | `Pending Payment`, 67 %, `can_pay` |
| S20 | Paid | `Pending Completion`, 83 %; `set_participation` / `set_task_checked` refused `SK003`; `can_complete` |
| S21 | Completed after paid | `Completed`, 100 %; everything locked |
| S22 | Payment only (no decision), both ack | `Pending Payment`, 50 %, `can_pay` |
| S23 | Second `confirm_payment` refused; `confirm_payment` while `can_pay = false` refused `SK006` | as stated |
| S24 | Decision, deadline passed, Yes vs No | expired, `final_conflict`, layout `expired`, 100 % red |
| S25 | Decision, deadline passed, only one answered | expired, `final_conflict` |
| S26 | Expired update: respond / tick / pay / complete | all refused `SK002`; acknowledge allowed |
| S27 | Acknowledge twice; try to acknowledge for the other parent; direct table write | one row only; others refused |
| S28 | Change my answer Yes→No before payment OK; after payment `SK003`; after expiry `SK002` | as stated |
| S29 | Active alert (closes_facility): update dated today, not completed / completed | expired / stays `Completed` |
| S30 | Seeded data: Vime vs Blessing | Vime `{active, anchor 2026-12-16, cap 2026-12-31, oldest 2026-10-22}`; Blessing inactive; `get_updates` hides > 2026-12-31 for Vime only |
| S31 | A parent who never acknowledged anything (test user) with a past update | `anchor 2026-09-08`, `cap 2026-09-23` |
| S32 | Acknowledge every past update | `gate_active = false`, whole year visible |
| S33 | Filter membership for S01–S22 | matches the filter definitions above |
| S34 | `get_filter_counts` vs `get_updates` for each filter, with and without a search string, for both parents | counts equal visible row counts |


## APPENDIX C2 — EVENT TEMPLATE CATALOGUE (create ALL of these as `event_templates`)

Flag legend: **A** = acknowledgement (always), **T*n*** = *n* default to-do items, **D** = parent participation decision, **P** = payment confirmation, **DL** = has a response deadline, **CLOSED** = facility closed. Group defaults apply to every title in the group unless a title lists its own flags. `event_type` shown per group (internal only). Activity templates `is_demo = true`; board/verified-observance templates `is_demo = false`. Titles marked ○ are created **inactive** (kept for future years / not Grade-3 relevant / not producing 2026–27 instances).

### SCHOOL category

**S-1 School-year milestones** (`school_announcement`/`celebration`; default **A**): First Day of School · Welcome Back to School · New School-Year Information · School Photo Day (**A, T2**: "Review photo ordering information", "Return the photo order form if ordering prints") · Picture Retake Day (**A, T1**) · School-Wide Assembly · School Spirit Day (**A, T1**: "Prepare spirit-day clothing") · School-Wide Celebration · School Year-End Assembly · Last Day of School.

**S-2 School calendar and administration** (`school_calendar`/`informational`/`deadline`; default **A**): Professional Development Day (**CLOSED**, board date) · School Closure (**CLOSED**) ○ · Holiday Closure (**CLOSED**, board date) · Winter Break (**CLOSED**, board date) · March Break (**CLOSED**, board date) · School Schedule Change · Early Dismissal · Late Start · School-Wide Information Update · Parent Information Evening (**A, D, DL**) · School Council Meeting · Parent-Teacher Conference Scheduling (**A, T1, DL**) · Parent-Teacher Interview Reminder · School Policy Update · School Handbook Distribution · Permission Form Deadline (**A, T2, DL**) · Emergency Contact Information Update (**A, T2, DL**) · Student Information Verification (**A, T2**) · Registration Deadline (**A, T2, DL**) · School Supply Reminder (**A, T1**) · Lost and Found Notice.

**S-3 School-wide activities** (`celebration`/`fundraiser`/`informational`; default **A**): Terry Fox Run (**A, T3**: "Review event information", "Prepare suitable clothing", "Review any optional fundraising information") · Walk to School Event · School Spirit Week · Literacy Week · Science Fair (**A, D**) · Art Showcase · Music Performance · School Concert (**A, D, DL**) · Talent Show (**A, D, DL**) · Sports Day (**A, T2**) · Track and Field Day (**A, T2**) · Fun Fair (**A, D, P, DL**) · School Carnival (**A, D, P, DL**) · School-Wide Reading Event · Community Service Activity · Food Drive (**A, T1**) · Clothing Drive (**A, T1**) · Toy Drive (**A, T1**) · Charity Fundraiser (**A, D**) · Book Fair (**A, D, P, T1, DL**: "Review book fair information") · Scholastic Book Order Deadline (**A, T1, DL**) · School Fundraising Campaign (**A, D**) · School Garden Activity · Environmental Cleanup Activity (**A, T2**) · Recycling Initiative (**A, T1**) · Graduation or Grade Celebration ○ (not applicable to Grade 3) · Pizza Lunch Day (**A, D, P, DL**).

**S-4 Trips and external activities** (`field_trip`; default **A, D, P, T3, DL** for real trips): School Field Trip (**A, D, P, T3, DL**: "Review the field trip information", "Complete the permission form", "Prepare a packed lunch") · Museum Visit · Theatre Visit · Nature Centre Visit · Outdoor Education Trip · Community Walk (**A, T2**) · Local Library Visit (**A, T1**) · Sports Competition (**A, D**) · Inter-School Event · Transportation Information (**A**) · Bus Departure Reminder (**A**) · Bus Return Reminder (**A**) · Field Trip Permission Form (**A, T1, DL**) · Field Trip Payment Reminder (**A, P, DL**) · Lunch Requirement for Trip (**A, T1**) · Clothing and Equipment Reminder (**A, T2**) · Trip Cancellation or Change ○ (cancellations/versions are out of scope) · Skating Trip (**A, D, P, T3, DL**).

**S-5 Parent-facing information** (`informational`; default **A**): School Newsletter · Monthly School Update · Upcoming Event Reminder · School Photo Ordering Information · Fundraising Order Deadline (**A, P, DL**) · School Event RSVP (**A, D, DL**) · Volunteer Registration (**A, D**) · Volunteer Availability Request (**A, D**) · Parent Information Session (**A, D**) · School Council Information · Student Progress Information (general, class-level wording only) · Report Card Availability · Report Card Distribution · School Year-End Information.

### IN-CLASS category (only for the student's class)

**C-1 Assignments and learning** (`classroom_activity`/`deadline`; default **A**): Reading Log Due (**A, T1**) · Weekly Reading Challenge (**A, T1**) · Spelling Test (**A, T1**) · Vocabulary Quiz · Math Quiz · Math Worksheet Due (**A, T1**) · Math Practice Reminder · Science Project (**A, T2**) · Science Experiment · Science Presentation (**A, T1**) · Social Studies Project · Research Assignment · Writing Assignment · Essay Deadline ○ (use "Writing Assignment" for Grade 3) · Book Report (**A, T2**) · Oral Presentation (**A, T2**) · Show and Tell (**A, T1**) · Group Project · Individual Project · Classroom Assessment · Unit Test · Practice Worksheet (**A, T1**) · Learning Portfolio Submission (**A, T1**) · Project Materials Reminder (**A, T2**) · Homework Reminder.

**C-2 Classroom activities** (`classroom_activity`/`celebration`; default **A**): Library Day · Library Book Return (**A, T3**: "Locate the library book", "Pack the book in the school bag", "Return the book") · Classroom Reading Day · Reading Buddy Activity · Art Class Project (**A, T1**) · Craft Activity (**A, T1**) · Cooking Activity (**A, D**) · Gardening Activity · Science Demonstration · STEM Activity · Coding Activity · Math Games · Outdoor Learning (**A, T2**) · Nature Observation · Classroom Experiment · Group Discussion · Classroom Presentation · Classroom Celebration (**A, D**) · Classroom Movie Activity (**A, D**) · Classroom Game Day · Classroom Activity Materials Reminder (**A, T2**).

**C-3 Student participation — bring-from-home** (`classroom_activity`; default **A, T1**): Bring an Item from Home · Bring a Book · Bring Recyclable Materials (**T2**) · Bring Art Supplies · Bring a Costume or Themed Clothing (**A, D, DL**) · Bring Sports Equipment · Bring a Water Bottle · Bring Lunch or a Snack · Bring a Signed Form (**DL**) · Bring a Completed Worksheet · Bring a Library Book · Bring a Project · Bring a Musical Instrument ○ (only where applicable).

**C-4 Physical education and sports** (`classroom_activity`; default **A**): Gym Day Reminder (**A, T1**: "Pack indoor running shoes") · Outdoor Physical Education (**A, T1**) · Sports Equipment Reminder (**A, T1**) · Running Activity · Fitness Challenge · Swimming Activity ○ (where applicable) · Skating Activity ○ (the Skating Trip in S-4 is used instead) · Team Sports Activity · Sports Equipment Return (**A, T1**).

**C-5 Classroom administration** (`informational`; default **A**): Classroom Newsletter · Teacher Update · Weekly Classroom Plan · Classroom Schedule Change · Homework Schedule Update · Classroom Supply Request (**A, T2**) · Classroom Permission Form (**A, T1, DL**) · Classroom Photo Activity · Classroom Volunteer Request (**A, D**) · Classroom Seating or Activity Information ○ (only where appropriate) · Classroom Progress Update (class-level wording only; **never** individual academic data).

### OCCASION category (default **A**; no location/time; `celebration`/`informational`/`school_calendar`)
Create one template per row of **Appendix C5-B** (recurrence = the rule shown there) **plus** these inactive ○ templates for future years: Movable observances whose dates must be verified each year (Navaratri, Mawlid, Rosh Hashanah, Yom Kippur, Sukkot, Purim, Holi, Orthodox Easter, Nowruz, Bodhi Day, Ganesh Chaturthi) — `manually_scheduled`. **Do not** create Movember (not suitable for this age group) or "Ontario Day" (could not be verified). Occasion templates describe the occasion respectfully and neutrally ("An occasion recognising…") and **never assume every family observes it**; a school announcement or class activity is created only where C3/C4 name one, and those records are illustrative.

*(Template count: S-1 10 + S-2 21 + S-3 27 + S-4 18 + S-5 14 = 90 School; C-1 25 + C-2 21 + C-3 13 + C-4 9 + C-5 11 = 79 In-Class; Occasion ≈ 55 including inactive ones → about 225 templates.)*

---

## APPENDIX C3 — DATASET PLAN: ≈ 280 UPDATES (tolerance ± 10 %)

**Budget by group** (counts include the named fixtures of C4; total 282):
| Group | Count | Source / flag |
|---|---|---|
| A Board closures and calendar cards (C5-A) | 28 | `board_calendar`, `is_demo=false` |
| B School milestones, calendar/administration, parent information | 50 | `demo_school` |
| C School-wide activities and fundraisers | 35 | `demo_school` |
| D Trips and external activities | 15 | `demo_school` |
| E In-Class assignments and learning | 43 | `demo_classroom` |
| F In-Class activities and participation (bring-from-home) | 42 | `demo_classroom` |
| G In-Class PE and classroom administration | 26 | `demo_classroom` |
| H Occasions that are not closures (C5-B) | 43 | `observance`, `is_demo=false` |

**Series and one-offs** (all dates below are final and were checked against the board calendar: none falls on a closed day or a weekend). Fixtures in **bold** are defined exactly in C4. If two updates share a date that is fine as long as their titles differ.

- **B — School milestones, calendar/administration, parent information (50):**
  First Day of School (**F01**, Sep 8) · Welcome Back & New School-Year Information (Sep 9) · School Handbook Distribution (Sep 9) · School Supply Reminder (Sep 10) · Emergency Contact Information Update (Sep 10, deadline Sep 18, T2) · Student Information Verification (Sep 14) · Parent Information Evening (Sep 17, D, deadline Sep 15) · **School Photo Day (F03)** · Picture Retake Day (Nov 3) · School Spirit Day ×3 (Oct 9, Feb 12, May 14) · School-Wide Assembly ×3 (Oct 2, Jan 29, Apr 23) · School Council Meeting ×8 (Sep 29, Oct 27, Nov 24, Jan 26, Feb 23, Mar 30, Apr 27, May 25) · Parent-Teacher Interview Scheduling (Nov 2, deadline Nov 6, T1) · **Parent-Teacher Interview Reminder (F14)** · Report Card Availability ×3 (**F15** Nov 19 as "First Progress Report Available", Feb 25, Jun 24) · Early Dismissal ×3 (Nov 13, Mar 12, Jun 11) · Late Start (Jan 8) · School Schedule Change (Mar 8) · School Policy Update ×2 (**F28** Jan 12, Apr 13) · Monthly School Update ×9 (Oct 5, Nov 2, Dec 7, Jan 4, Feb 1, Mar 1, Apr 5, May 3, Jun 7) · Registration Deadline (Jan 29, T2, deadline Jan 29) · Lost and Found Notice ×2 (Oct 21, Mar 3) · School Year-End Information (Jun 22) · School Year-End Assembly (Jun 24) · Last Day of School (Jun 30) · **Remembrance Day Ceremony (F11)** · **Winter Celebration & Last Day Before Break (F27)** · **Parent Information Evening RSVP (F19)**.
- **C — School-wide activities and fundraisers (35):**
  **Terry Fox Run (F02)** · Walk to School Day (Oct 7) · School Spirit Week ×2 (Oct 19, Feb 8) · Literacy Week (Jan 25) · Science Fair (Mar 4, D) · Art Showcase (May 13) · **Winter Concert (F22)** · School Concert (Jun 9, D, deadline Jun 2) · Talent Show (Apr 15, D, deadline Apr 8) · Sports Day (Jun 10, T2) · Track and Field Day (Jun 17, T2) · Fun Fair (May 28, D, P $10.00, deadline May 21) · School Carnival (Feb 26, D, P $8.00, deadline Feb 19) · School-Wide Reading Event ×2 (Nov 4, Mar 2) · Community Service Activity (Apr 9) · Food Drive ×2 (Nov 9, Mar 8, T1) · Clothing Drive (Jan 18, T1) · Toy Drive (Dec 1, T1) · Charity Fundraiser ×2 (Feb 5, May 7, D) · **Book Fair (F05)** · Book Fair (Mar 23, D, P $10.00, deadline Mar 19) · Scholastic Book Order Deadline ×3 (Oct 2, Jan 22, Apr 16; P, deadline same day, T1) · School Fundraising Campaign (Sep 29, D) · School Garden Activity (May 18) · Environmental Cleanup Activity (Apr 21, T2) · Recycling Initiative (Oct 14, T1) · **Pizza Lunch Day (F10)** · Pizza Lunch Day (Mar 5, D, P $5.00, deadline Mar 2).
- **D — Trips and external activities (15):**
  **Field Trip: Niagara Falls History Museum (F06)** · Field Trip Permission Form (Oct 1, T1, deadline Oct 9) · Bus Departure Reminder (Oct 15) · Bus Return Reminder (Oct 16) · Transportation Information (Oct 14) · Local Library Visit (Oct 28, T1) · Nature Centre Visit ×2 (Nov 10, May 11; D, P $11.00, T3, deadlines Nov 4 / May 4) · Outdoor Education Day (May 12; D, P $15.00, T3, deadline May 5) · **Skating Trip (F24)** · **Theatre Visit (F29)** · Community Walk ×2 (Sep 25, Apr 29; T2) · Sports Competition (May 20, D, deadline May 13) · Inter-School Event (Jun 3).
- **E — In-Class assignments and learning (43):**
  Reading Log Due ×14 (**about every third Friday**: Sep 18, Oct 9, Oct 30, Nov 20, Dec 11, Jan 8, Jan 29, Feb 19, Mar 12, Apr 2, Apr 23, May 14, Jun 3 (Thursday — Jun 4 is closed), Jun 18; T1, no deadline) · Spelling Test ×6 (Thursdays: Oct 8, Nov 26, Jan 21, Mar 4, Apr 22, Jun 3; T1) · Vocabulary Quiz ×3 (Oct 15, Jan 14, Apr 8) · Math Quiz ×4 (**F18** Nov 24, Jan 19, Mar 23, May 11) · Math Assessment / Unit Test ×3 (**F13** Nov 17, Feb 9, Jun 8) · Math Worksheet Due ×2 (Oct 6, Feb 2; T1) · Science Project (Oct 29, T2) · **Science Project Materials (F09)** · **Little Scientists – Science Experiment Day (F17)** · Science Presentation (Mar 10, T1) · Social Studies Project (Apr 7, T2) · Research Assignment (May 4) · Writing Assignment (Jan 26) · Book Report (Feb 17, T2) · Oral Presentation (Mar 25, T2) · Show and Tell ×2 (Oct 23, Apr 16; T1).
- **F — In-Class activities and bring-from-home (42):**
  Library Day ×9 (Thursdays: Oct 1, Oct 29, Nov 26, Jan 7, Feb 4, Mar 4, Apr 1, Apr 29, May 27) · Library Book Return ×6 (**F07** Oct 22, Nov 25, Feb 3, Mar 3, Apr 28, May 26; T3) · Reading Buddy Activity ×4 (Oct 20, Jan 20, Mar 31, **F25** Dec 9) · Art Class Project ×2 (Nov 3, Feb 4; T1) · Craft Activity (Apr 6, T1) · Cooking Activity (Jan 13, D, deadline Jan 8) · STEM Activity ×2 (Oct 13, Feb 11) · Coding Activity ×2 (Dec 10, Mar 24) · Outdoor Learning ×2 (Oct 8, May 3; T2) · Nature Observation (Apr 12) · Classroom Celebration ×2 (**F08** Oct 30; Valentine's Activity Feb 12, D, deadline Feb 9) · **Classroom Movie Afternoon (F12)** · Classroom Game Day (Jan 22) · Bring-from-home ×6 (Bring Lunch or a Snack Sep 21; Bring a Signed Form Oct 5, T1, deadline Oct 2; Bring Recyclable Materials Oct 28, T2; Bring a Book Nov 16; Bring Art Supplies Jan 7; Bring a Water Bottle Jun 1) · **Popcorn Day (F21)** · **Holiday Craft Afternoon (F26)**.
- **G — In-Class PE and classroom administration (26):**
  Gym Day Reminder ×5 (Sep 11, Nov 4, Jan 14, Mar 10, May 5; T1) · Outdoor Physical Education ×2 (Sep 28, May 19; T1) · Sports Equipment Reminder ×2 (Apr 14, Jun 7; T1) · Fitness Challenge ×2 (Jan 25, Apr 19) · Sports Equipment Return (Jun 14, T1) · Classroom Newsletter ×4 (Oct 5, Dec 7, Feb 1, Apr 5) · Weekly Classroom Plan ×2 (Sep 14, Jan 4) · Classroom Supply Request (Sep 15, T2) · Classroom Permission Form (Sep 16, T1, deadline Sep 23) · Classroom Volunteer Request ×2 (Sep 22, Jan 11; D) · Classroom Photo Activity (Mar 31) · Teacher Update ×2 (Oct 1, Mar 9) · Homework Schedule Update (Jan 6).
- **A (28) and H (43):** exactly the rows of C5-A and C5-B.

**Generic rules for every generated update**
- Weekday school days only (except observance cards, which may fall on weekends); never on a closed day; never two updates with the same title on the same date.
- **Flags mix** for non-fixture updates: ≈ 45 % acknowledgement only; ≈ 35 % with 1–4 to-dos; ≈ 18 % with a participation decision; ≈ 12 % with payment (payment events: 70 % also ask a decision; amounts $2.00–$25.00 in 50-cent steps, stored as cents).
- **Times:** assemblies 9:00–9:45 AM; concerts/performances 1:00–2:00 PM; whole-day events 9:00 AM–3:00 PM; trips 9:30 AM–2:30 PM; classroom activities 10:00–11:00 AM or 1:30–2:30 PM; "due"/reminder/information updates have **no time** (date-only, `deadline_date` = event date when a deadline is wanted, otherwise none). Occasion cards: no time, no location.
- **Deadlines:** if present, 2–10 days before the event (Friday-before for Monday events); response-type events (decision/payment) always have one.
- **Locations:** `Regular Classroom`, `Gymnasium`, `Library`, `School Sports Ground`, `Science Classroom`, `Music Room`, `Main Office`, `Multipurpose Room`, `Outdoor Learning Area`; trips use the venue name only (e.g. "Niagara Falls History Museum").
- **Authors:** School → Principal / Vice-Principal / Office Administrator; In-Class → Grade 3 Teacher (Librarian for library items, Physical Education Teacher for gym items, Science Teacher for science); Occasion & board cards → Office Administrator.
- **Descriptions:** per Stage 3.5; to-do titles are short imperative sentences ("Pack a water bottle."); none mention allergies, health, religion of the family or individual performance.

---

## APPENDIX C4 — NAMED FIXTURES (create exactly; reference date for history = **2026-11-20**)

Legend: **B** = Blessing, **V** = Vime; ✓ acknowledged / ✗ not; ticks "item# by parent"; times of history entries are before the deadline/event. Expected = what the server must return for the viewer in the stated state.

| ID | Date | Title · Category · Location / time · Flags | Deadline | Blessing | Vime | Expected |
|---|---|---|---|---|---|---|
| F01 | 2026-09-08 | First Day of School · School · no time · A | — | ✓, completed by B | ✓ | Completed 100 % |
| F02 | 2026-09-18 | Terry Fox Run · School · School Sports Ground 9:30–11:00 AM · A, T3 ("Review event information", "Prepare suitable clothing", "Review any optional fundraising information") | — | ✓; ticks 1 B, 3 B | ✓; tick 2 V; **completed by V** | Completed 100 % |
| F03 | 2026-09-24 | School Photo Day · School · Gymnasium · A, T2 ("Review photo ordering information", "Return the photo order form if ordering prints") | — | ✓; both ticks B; not completed | ✓ | Missed Deadline 100 % (red) |
| F04 | 2026-09-30 | Orange Shirt Day – National Day for Truth and Reconciliation · Occasion · A, T2 ("Review the school information", "Prepare an orange shirt if the school activity requests it") | — | ✓; completed by B | ✓; ticks 1–2 V | Completed 100 % |
| F05 | 2026-10-06 | Scholastic Book Fair · School · Library · A, D, P **$10.00**, T1 ("Review book fair information") | 2026-10-02 | ✓; tick 1 B; completed by B | ✓; **paid by V**; both Yes | Completed 100 % (Includes Payment) |
| F06 | 2026-10-16 | Field Trip: Niagara Falls History Museum · School · Niagara Falls History Museum 9:30 AM–2:30 PM · A, D, P **$12.00**, T3 ("Review the field trip information", "Complete the permission form", "Prepare a packed lunch") | 2026-10-09 | ✓; ticks 1 B, 3 B; **paid by B**; Yes | ✓; tick 2 V; **completed by V**; Yes | Completed 100 % |
| F07 | 2026-10-22 | Library Book Return · In-Class · Library · A, T3 ("Locate the library book", "Pack the book in the school bag", "Return the book") | — | ✓; all 3 ticked by B; not completed | **✗** | Missed Deadline 50 % |
| F08 | 2026-10-30 | Halloween Costume Day · In-Class · Regular Classroom 9:00 AM–3:00 PM · A, D (no payment) | 2026-10-28 | ✓; **Yes** | ✓; **No** | Missed Deadline 100 %; Expired layout + conflict line |
| F09 | 2026-11-05 | Science Project Materials · In-Class · Science Classroom · A, T3 ("Review the requested materials", "Prepare the materials", "Send the materials to school") | 2026-11-02 | ✓; tick 1 B only | **✗** | Missed Deadline 50 % (overdue tasks) |
| F10 | 2026-11-06 | Pizza Lunch Day · School · Multipurpose Room 11:30 AM–12:30 PM · A, D, P **$5.00** | 2026-11-03 | ✓; **Yes** | ✓; **no answer** | Missed Deadline 100 %; conflict line (incomplete) |
| F11 | 2026-11-11 | Remembrance Day Ceremony · Occasion · A | — | ✓ | ✓ | Missed Deadline 100 % |
| F12 | 2026-11-12 | Classroom Movie Afternoon · In-Class · Regular Classroom 1:30–2:30 PM · A, D | 2026-11-09 | ✓; **No** | ✓; **No**; **completed by V** | Completed 100 % (agreed Not Interested) |
| F13 | 2026-11-17 | Math Assessment: Fractions · In-Class · A | — | ✓ | ✓ | Missed Deadline 100 % |
| F14 | 2026-11-18 | Parent-Teacher Interview Reminder · School · A | — | ✓ | **✗** | Missed Deadline 50 % |
| F15 | 2026-11-19 | First Progress Report Available · School · A | — | ✓ | **✗** | Missed Deadline 50 % |
| F16 | 2026-11-20 | World Children's Day · Occasion · A | — | ✓ | **✗** | Missed Deadline 50 % |
| F17 | 2026-11-23 | Little Scientists – Science Experiment Day · In-Class · Science Classroom 11:00 AM–12:00 PM · A, T4 ("Pack a small hand towel", "Pack an extra set of clothes", "Pack a small hand sanitizer", "Ensure proper footwear") | — | ✓; none ticked | **✗** | Pending Acknowledgement 25 % |
| F18 | 2026-11-24 | Math Quiz: Multiplication Facts · In-Class · A | — | **✗** | **✗** | Pending Acknowledgement 0 % (not started) |
| F19 | 2026-11-26 | Parent Information Evening RSVP · School · Multipurpose Room 6:30–7:30 PM · A, D | 2026-11-24 | ✓; **Yes** | ✓; **No** | Pending Response 50 %; red conflict notice |
| F20 | 2026-11-30 | Winter Festival of Lights · Occasion · A | — | ✓ | ✓ | Pending Completion 67 % |
| F21 | 2026-12-02 | Popcorn Day · In-Class · Regular Classroom 11:30 AM–12:15 PM · A, D, P **$2.50**, T2 ("Send a reusable bowl or container", "Label the container with your child's name") | 2026-11-27 | ✓; Yes; tick 1 B | ✓; Yes | Pending Task 50 %; payment locked |
| F22 | 2026-12-03 | Winter Concert · School · Gymnasium 1:00–2:00 PM · A, D | 2026-11-30 | ✓; Yes | ✓; Yes | Pending Completion 75 % |
| F23 | 2026-12-04 | Hanukkah Begins at Sundown · Occasion · A | — | ✓ | **✗** | Pending Acknowledgement 33 % |
| F24 | 2026-12-08 | Skating Trip · School · Local arena 9:30 AM–2:30 PM · A, D, P **$9.00**, T3 ("Review the trip information", "Pack warm clothing and mittens", "Pack a water bottle") | 2026-12-01 | ✓; Yes; ticks 1 B, 3 B | ✓; Yes; tick 2 V | Pending Payment 67 %; **Pay now enabled** |
| F25 | 2026-12-09 | Reading Buddies · In-Class · Library 10:00–11:00 AM · A | — | ✓ | ✓ | Pending Completion 67 %; completion toggle available |
| F26 | 2026-12-16 | Holiday Craft Afternoon · In-Class · Regular Classroom 1:30–2:30 PM · A, D, P **$4.00**, T2 ("Review the craft kit information", "Send a labelled smock or old shirt") | 2026-12-11 | ✓; Yes; tick 1 B; **paid by B** | ✓; Yes; tick 2 V | Pending Completion 83 %; answers + checklist locked |
| F27 | 2026-12-18 | Winter Celebration & Last Day Before Break · School · A | — | **✗** | **✗** | Pending Acknowledgement 0 % |
| F28 | 2027-01-12 | School Policy Update · School · A | — | ✗ | ✗ (hidden from V by the gate) | 0 % |
| F29 | 2027-02-18 | Theatre Visit: Matinee Performance · School · A, D, P **$14.00**, T2 ("Review the visit information", "Send a packed lunch") | 2027-02-10 | ✗ | ✗ (hidden from V) | 0 % |

All unmentioned updates dated before 2026-11-21 follow the bulk rules in Stage 3.6. Result checks: Vime's latest acknowledged event date is **2026-12-16 (F26)** → cap **2026-12-31**; her oldest unacknowledged past update is **F07 (2026-10-22)**. Blessing has acknowledged every past update → no gate.


---

## APPENDIX C5 — VERIFIED DATES

### C5-A  Board calendar — DSBN 2026–27 **elementary** calendar (insert into `board_calendar_entries`, `is_verified = true`)
Source: https://www.dsbn.org/wp-content/uploads/2026/07/2026-27-school-year-calendar-elementary.pdf (re-verify in Stage 3). In that PDF every instructional day carries a cycle number; the dates below are the weekdays **without** one, plus first/last day. Generate one `school_updates` card per row, `is_demo = false`, `source_type = board_calendar`. Closure cards: `is_facility_closed = true`, author Office Administrator, description e.g. "School is closed for students. Classes resume on the next school day." (no invented details).

| Date(s) | Type | Card title | Category | Closed |
|---|---|---|---|---|
| Wed 2026-09-02, Thu 2026-09-03 | `pd_day` | Professional Development Day | School | yes |
| Mon 2026-09-07 | `statutory_holiday` | Labour Day | Occasion | yes |
| Tue 2026-09-08 | `first_day` | First Day of School (**this is F01** — do not create a second card) | School | no |
| Mon 2026-10-12 | `statutory_holiday` | Thanksgiving | Occasion | yes |
| Mon 2026-10-26 | `pd_day` | Professional Development Day | School | yes |
| Fri 2026-11-27 | `pd_day` | Professional Development Day | School | yes |
| Mon 2026-12-21 → Thu 2026-12-24 (4 days) | `winter_break` | Winter Break | School | yes (one card per weekday) |
| Fri 2026-12-25 | `statutory_holiday` | Christmas Day | Occasion | yes |
| Mon 2026-12-28 → Thu 2026-12-31 (4 days) | `winter_break` | Winter Break | School | yes |
| Fri 2027-01-01 | `statutory_holiday` | New Year's Day | Occasion | yes |
| Fri 2027-01-15 | `pd_day` | Professional Development Day | School | yes |
| Mon 2027-02-15 | `statutory_holiday` | Family Day | Occasion | yes |
| Mon 2027-03-15 → Fri 2027-03-19 (5 days) | `march_break` | March Break | School | yes |
| Fri 2027-03-26 | `statutory_holiday` | Good Friday | Occasion | yes |
| Mon 2027-03-29 | `statutory_holiday` | Easter Monday | Occasion | yes |
| Fri 2027-04-30 | `pd_day` | Professional Development Day | School | yes |
| Mon 2027-05-24 | `statutory_holiday` | Victoria Day | Occasion | yes |
| Fri 2027-06-04 | `pd_day` | Professional Development Day | School | yes |
| Wed 2027-06-30 | `last_day` | Last Day of School | School | no |

That is **28 closure cards** + the First Day and Last Day cards. Classes resume **Mon 2027-01-04**. Not entered on purpose: **Tue Sept 1 and Fri Sept 4, 2026** (non-school, type not provable → `No Events`). Remembrance Day (Nov 11) and Sept 30 are **school days**. Sept 2–3 are labelled PD days by owner approval. June 30 has an instructional-day number in the PDF, so it is a normal last day (not a PD day).

### C5-B  Occasions (non-closure) — 43 cards, `source_type = observance`, `is_demo = false`
Status: **✓** = fixed-date definition or rule (checked) · **VERIFIED** = confirmed from sources while writing this prompt · **EXPECTED** = depends on moon sighting; the description must say so · **VERIFY** = you must confirm from an official/reliable source before inserting, otherwise omit and report (OD-19). Weekend rows are allowed (U-21). A card on a date that also has a closure card (e.g. St. Patrick's Day during March Break) simply appears next to it.
Fixture overlays (these ARE the cards, do not duplicate): #2 = **F04**, #8 = **F11** ("Remembrance Day Ceremony"), #10 = **F16**, #11 = **F23**, #31 = the "Earth Day Classroom Activity" example (Occasion, T2: "Review the activity information", "Bring requested materials if applicable").

| # | Date | Title | Rule | Status |
|---|---|---|---|---|
| 1 | Tue 2026-09-08 | International Literacy Day | fixed Sep 8 | ✓ |
| 2 | Wed 2026-09-30 | Orange Shirt Day – National Day for Truth and Reconciliation | fixed Sep 30 | ✓ |
| 3 | Mon 2026-10-05 | World Teachers' Day | fixed Oct 5 | ✓ |
| 4 | Sat 2026-10-10 | World Mental Health Day | fixed Oct 10 | ✓ |
| 5 | Sat 2026-10-31 | Halloween | fixed Oct 31 | ✓ |
| 6 | Sun 2026-11-08 | Diwali | `manually_scheduled` | VERIFIED |
| 7 | Sun 2026-11-08 | Indigenous Veterans Day | fixed Nov 8 | ✓ |
| 8 | Wed 2026-11-11 | Remembrance Day | fixed Nov 11 | ✓ |
| 9 | Mon 2026-11-16 | Bullying Awareness and Prevention Week Begins | Ontario, third week of November | VERIFY |
| 10 | Fri 2026-11-20 | World Children's Day | fixed Nov 20 | ✓ |
| 11 | Fri 2026-12-04 | Hanukkah Begins at Sundown | `manually_scheduled` (evening Dec 4 → Dec 12) | VERIFIED |
| 12 | Sat 2026-12-12 | Hanukkah Ends | as above | VERIFIED |
| 13 | Mon 2026-12-21 | Winter Solstice | astronomical (Dec 21 in Ontario) | ✓ |
| 14 | Sat 2026-12-26 | Kwanzaa Begins | fixed Dec 26 | ✓ |
| 15 | Thu 2026-12-31 | New Year's Eve | fixed Dec 31 | ✓ |
| 16 | Wed 2027-01-27 | Family Literacy Day | annual Jan 27 | VERIFY |
| 17 | Mon 2027-02-01 | Black History Month Begins | fixed Feb 1 | ✓ |
| 18 | Sat 2027-02-06 | Lunar New Year | `manually_scheduled` | VERIFIED |
| 19 | Mon 2027-02-08 | Ramadan Expected to Begin | `manually_scheduled` (about Feb 8; moon sighting) | EXPECTED |
| 20 | Sun 2027-02-14 | Valentine's Day | fixed Feb 14 | ✓ |
| 21 | Wed 2027-02-24 | Pink Shirt Day | last Wednesday of February | ✓ |
| 22 | Mon 2027-03-08 | International Women's Day | fixed Mar 8 | ✓ |
| 23 | Wed 2027-03-10 | Eid al-Fitr Expected (March 9 or 10) | `manually_scheduled` | EXPECTED |
| 24 | Wed 2027-03-17 | St. Patrick's Day | fixed Mar 17 | ✓ |
| 25 | Mon 2027-03-22 | World Water Day | fixed Mar 22 | ✓ |
| 26 | Sun 2027-03-28 | Easter | `western_easter` | ✓ |
| 27 | Fri 2027-04-02 | World Autism Awareness Day | fixed Apr 2 | ✓ |
| 28 | Wed 2027-04-14 | Vaisakhi | `manually_scheduled` | VERIFY |
| 29 | Mon 2027-04-19 | National Volunteer Week Begins | annual (third week of April) | VERIFY |
| 30 | Wed 2027-04-21 | Passover Begins at Sundown | `manually_scheduled` | VERIFY |
| 31 | Thu 2027-04-22 | Earth Day | fixed Apr 22 | ✓ |
| 32 | Fri 2027-04-23 | World Book Day | fixed Apr 23 | ✓ |
| 33 | Mon 2027-05-03 | Asian Heritage Month Begins | fixed (May) | ✓ |
| 34 | Mon 2027-05-03 | Canadian Mental Health Week Begins | first full week of May | VERIFY |
| 35 | Sun 2027-05-09 | Mother's Day | second Sunday of May | ✓ |
| 36 | Sun 2027-05-16 | Eid al-Adha Expected (May 16 or 17) | `manually_scheduled` | EXPECTED |
| 37 | Thu 2027-05-20 | World Bee Day | fixed May 20 | ✓ |
| 38 | Mon 2027-05-31 | National AccessAbility Week Begins | last week of May | VERIFY |
| 39 | Tue 2027-06-01 | National Indigenous History Month Begins | fixed (June) | ✓ |
| 40 | Tue 2027-06-01 | Pride Month Begins | fixed (June) | ✓ |
| 41 | Sat 2027-06-05 | World Environment Day | fixed Jun 5 | ✓ |
| 42 | Sun 2027-06-20 | Father's Day | third Sunday of June | ✓ |
| 43 | Mon 2027-06-21 | National Indigenous Peoples Day | fixed Jun 21 | ✓ |

Also keep the DSBN "Days of Significance" calendar (dsbn.org) as a cross-check source. Not seeded: Movember, "Ontario Day", Orthodox Easter and other movable observances (inactive templates only).

---

## APPENDIX C6 — EVERY STRING IN THE UI (use exactly; Figma text is authoritative when it differs only in spacing)

| Where | Text |
|---|---|
| Login | `Hello Parent👋` · placeholders `Student ID`, `Password` · button `Login` · error `Invalid Credentials` · hint text = node 225:622 exactly |
| Header | `skool` (wordmark) |
| Calendar | weekday headers `SUN MON TUE WED THU FRI SAT` · legend `School`, `In-Class`, `Occasion` · `Today` · weekend row `Weekend - Facility Closed` · empty row `No Events` · month heading e.g. `Nov 2026` · date heading e.g. `Wednesday, Nov 18` |
| Updates | search placeholder `Search Events` · chips `All (N)`, `Completed (N)`, `Includes Payment (N)`, `Pending Acknowledgement (N)`, `Pending Task (N)`, `Not Completed (N)`, `Missed The Deadline (N)` · hint `Acknowledge the oldest updates to see more` · no result: Figma component or `No results found` |
| Event card | badges `SCHOOL` `IN-CLASS` `OCCASION` · `Payment Required` · `Facility Closed` · `Deadline: {MMM d, yyyy}` · labels `Pending Acknowledgement`, `Pending Task`, `Pending Response`, `Pending Payment`, `Pending Completion`, `Completed`, `Missed Deadline` · value `NN%` |
| Detail — deadline | `Response Deadline` · `{MMMM d, yyyy}` · `N days left` / `1 day left` / `Due today` · missed: `Missed Deadline` + `Due: {MMMM d, yyyy}` |
| Detail — acknowledge | button `Acknowledge` · `Waiting for both parent’s acknowledgment.` · `Waiting for the other parent’s acknowledgment.` + `See Details` · `Waiting for your acknowledgment.` + `See Details` · `Both parents have acknowledged this update.` + `See Details` |
| Popup | rows `Blessing (You)` / `Vime` (or reversed) with `h:mm a, MMM d` or `Pending` |
| Participation | `Is your kid interested?` · `Yes` · `No` · `Logged {MMM d, h:mm a}` · `Pending` · `Decisions Differ` · paragraph: `Both parents must agree on the same response by {MMMM d}. If no agreement is reached, it will be considered “Not Interested”, and the child will not be eligible to participate.` · expired: `Conflict in decisions – Marked as not interested` |
| To-Do | `To-Do List` · `(You)` / `Blessing` / `Vime` · `Both parents can see this selection.` |
| Payment | `Pay now $2.50` · `Vime paid $2.50` / `Blessing paid $…` / `You paid $2.50` |
| Bottom card | steps `Acknowledge`, `Payment`, `Complete`, `Expired` · `Mark as complete` → `Completed` |
| Navigation | `Calendar`, `Updates`, `More` |
| More | `Coming Soon` (×4) · `LOGOUT` · dialog `Log out?` / `Are you sure you want to log out?` / `Cancel` / `Log out` |
| Alert | `SCHOOL CLOSED` · subtitle (`Snow Day Alert`, `Weather Closure Alert`, `Power Outage Alert`, `Facility Closure Alert`, `Emergency Closure Alert`) · message per OD-13 · `I Acknowledge` · compact `SCHOOL CLOSED - {subtitle}` + `See Details` |
| Errors | `Couldn’t save. Please try again.` |

Typography: use the typographic apostrophe (’) and en dash (–) exactly as written above.

---

## APPENDIX C7 — INTEGRATIONS THAT STILL NEED AN OFFICIAL DATA SOURCE (document, do **not** build or fake)

Write this into `docs/INTEGRATIONS_REQUIRING_OFFICIAL_SOURCES.md`. For each item state: what is needed, why it is not built, who must provide it.
1. **School closure / transportation alerts.** Real alerts must come from the school or the school board (and the student-transportation service). **No endpoint is configured; do not invent URLs or credentials.** The `emergency_alerts` table is ready (`source_type`, `source_name`, `source_reference`, `starts_at`, `ends_at`, `expires_at`). The only alert today is the owner-approved demo record. A public weather alert (for example from Environment Canada) is **not** a confirmed school closure; any future integration must keep these separate: *public weather/emergency alert* vs *confirmed school closure* vs *school-confirmed schedule or transportation disruption*.
2. **School dashboard / publishing tool** (the source of real updates) — out of scope; the schema is its target. Needs: staff roles, write policies, approval flow.
3. **Board calendar for each future year.** Dates are never copied forward; the board's PDF/calendar for that year must be entered and marked verified first (`ADD_NEW_ACADEMIC_YEAR.md`).
4. **Moon-sighting observances** (Ramadan, Eid) — need an authoritative source each year; stored as "expected".
5. **Real parent identity.** Student ID + demo passwords is a prototype; a real deployment needs invitations/verification per parent and removal of the demo credentials.
6. **Payment processor** — the app only records a *confirmation*; no card data, no processor.
7. **Push notifications / messaging** — out of scope (the paper-plane icon is inert).

---
**END OF MASTER PROMPT**
