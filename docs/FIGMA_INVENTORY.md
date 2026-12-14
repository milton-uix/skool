# FIGMA INVENTORY

File Key: `ZYJIbl71PltO5dJ2lAwc8O`
Section 1 Root Node: `135:672` (width: 3153, height: 3453)
Inspection Date: 23 Nov 2026

---

## 1. Executive Summary & Verification

1. **Section 1 Recursion**: Section 1 (`135:672`) contains all 21 core frames, nested components, overlays, and status control variants required by the master prompt.
2. **Missing Element Discoveries**:
   - `Search Result / No Event`: Discovered at text node `226:644` (width 110, height 22, hidden by default). Text: `"No results found"`.
   - `ClosureNotice / Message`: Located at nodes `49:3464`, `49:3466`, `59:158`, `59:159`, `59:216`, `59:217`. Exact text: `"Weekend - Facility Closed"`.
   - `EmptyState / Message`: Located at nodes `49:3654`, `187:137`, `59:61`, `59:122`, `59:257`, `59:258`. Exact text: `"No Events"`.
   - `EventCard / Availability`: Located at frames `49:3442`, `49:3449`, `59:224`, `59:243` containing `EventCard / AvailabilityLabel` (`49:3381`, `49:3450`, `59:225`, `59:244`). Exact text: `"Facility Closed"`.
   - `Today Button` Instances: Discovered across three screens:
     * `44:2570` in `CalendarScreen / MonthView` (width 52, height 26, hidden by default)
     * `226:648` in `CalendarScreen / WeekView` (width 52, height 26, hidden by default)
     * `226:653` in `UpdatesScreen` (width 52, height 26, hidden by default)
3. **Credentials Check**:
   - The login hint text under `LoginForm` (`225:622`) contains `"Student ID: 1234"` and `"Password: mom/dad"`. This matches the owner-approved demo credentials specified in A7 OD-03.
   - **No other secret, API key, service-role token, or compromised credential was found in Figma.**
4. **Mismatches & Traps Identified**:
   - `CalendarViewOption / Month` (`44:2571`) and `/ Week` (`44:2574`): Mentioned in annotations but explicitly dropped by owner decision OD-17 (view switching is gesture-driven).
   - In `MoreScreen` (`140:1267`), annotation mentions six "Coming Soon" tiles; the frame visually renders four tiles (two rows of two). In accordance with A8 and OD-17, 4 tiles are implemented.
   - Category colours: Figma Week frame uses `#498591` for the School dot and badge. In accordance with OD-20, **`#1B6775` is used everywhere** for School.

---

## 2. Frame-by-Frame Index & Annotations

### Frame 1: `LoginScreen` (`140:1593`)
- **Dimensions**: 402 × 755 (positioned at x: 503, y: 2323)
- **Variants/Descendants**:
  - `Brand / Wordmark` (`140:1623`): Unbounded Regular 76.495px `#05354D`, capitalised `"skool"`.
  - `LoginForm` (`140:1641`): White card, width 370px, radius 16px, drop-shadow `1px 1px 3px rgba(0,0,0,0.1)`.
  - `LoginForm / Greeting` (`140:1643`): `"Hello Parent👋"` (Public Sans SemiBold 20px `#191C1B`).
  - `StudentIdField` (`140:1642`): Placeholder `"Student ID"` (Public Sans Regular 12px `#72787D`), border `1px #E5E5E5`, radius 8px.
  - `PasswordField` (`140:1661`): Placeholder `"Password"` (Public Sans Regular 12px `#72787D`), border `1px #E5E5E5`, radius 8px.
  - `LoginButton` (`140:1667`): Background `#05354D`, radius 8px, width 140px, text `"Login"` (Public Sans SemiBold 16px white).
  - Login Hint (`225:622`): `"Student ID: 1234"` / `"Password: mom/dad"` (Public Sans Regular 12px `#72787D`, centred).
- **Verbatim Annotation (`01 | Developer handoff: route index and shared rules`)**:
  > Scope: Section 1 (135:672), page 44:5. Root guides 01-26 + semantic notes.
  > LoginScreen (140:1593): Login disabled until Student ID/Password filled; wrong credentials -> form error. Success -> MonthView/today.
- **Visual Assets**:
  - Wordmark vector rendering
  - Custom addition per OD-03: `icon-eye.svg` and `icon-eye-off.svg` inside password field.

---

### Frame 2: `CalendarScreen / MonthView` (`44:2566`)
- **Dimensions**: 402 × 1025 (x: 61, y: 75)
- **Variants/Descendants**:
  - `CalendarHeader` (`44:2567`): Month heading (`44:2568`, Public Sans SemiBold 20/28 `#05354D`, letter spacing -0.55px).
  - `Today Button` (`44:2570`): Pill 52 × 26, label `"Today"`, hidden by default.
  - `Calendar / Panel` (`44:2216`): White panel radius 12px, padding 8px.
  - `Calendar / WeekdayHeaders` (`44:2217`): SUN-SAT headers (Public Sans 600 10px, SUN `#05354D`, others `#72787D`).
  - `Calendar / MonthGrid` (`44:2232`): 7 columns × 5 or 6 rows of 48px day cells.
  - `CalendarDay` variants: Default, Out-of-month, Today (`44:2291`), Selected (`44:2305`).
  - `EventIndicators / Dots` (`44:2237`): Dots Dot1, Dot2, Dot3 (School `#1B6775`, In-Class `#719B50`, Occasion `#B71ABA`).
  - `CalendarLegend` (`49:3173`): Swatches + labels (School, In-Class, Occasion) in Public Sans 500 11px `#42474D`.
  - `UpdatesList / DateHeading` (`44:2391`): Public Sans 600 14/22 `#72787D`.
  - `EventCard` (`49:2653`): Full card specification.
- **Verbatim Annotation (`02 | CalendarScreen / MonthView`)**:
  > Calendar/list sync, controls/scroll/swipes. Backend supplies actual content. In BOTH Calendar/Updates, ANY past event missing EITHER acknowledgement gates access to NEXT 15 UPCOMING EVENTS by event date.

---

### Frame 3: `CalendarScreen / WeekView` (`49:2866`)
- **Dimensions**: 402 × 1367 (x: 503, y: 75)
- **Variants/Descendants**:
  - `CalendarHeader` (`49:2867`): Month heading + `Today Button` (`226:648`).
  - `Calendar / WeekStrip` (`49:3265`): 7 `WeekDayColumn`s (weekday header + day cell). Selected column highlighted with `#F3F4F2` background (node `49:3290`).
  - `CalendarLegend` (`91:662`): Legend with swatches.
  - `CalendarLegend / Surface` (`91:677`): 40 × 4 drag handle pill centred at bottom of legend.
- **Verbatim Annotation (`03 | CalendarScreen / WeekView`)**:
  > Week view strip. Month -> Week collapse via scroll > 24px or upward drag. Week -> Month expansion ONLY via dragging CalendarLegend / Surface (91:677).

---

### Frame 4: `UpdatesScreen` (`49:3469`)
- **Dimensions**: 402 × 2910 (x: 945, y: 75)
- **Variants/Descendants**:
  - `Search Bar` (`226:652`): Search container with magnifier icon and input `"Search Events"`.
  - `UpdateFilters` (`49:3670`): 7 Filter chips (All, Completed, Includes Payment, Pending Acknowledgement, Pending Task, Not Completed, Missed The Deadline).
  - `FilterScrollIndicator` (`49:3673`): Fixed edge gradient fades.
  - `UpdatesList / PaginationHint` (`105:1869`): `"Acknowledge the oldest updates to see more"`.
  - `Search Result / No Event` (`226:644`): `"No results found"`.
  - `Today Button` (`226:653`): Floating today button instance.
- **Verbatim Annotation (`04 | UpdatesScreen`)**:
  > Date chronology, single filter at a time. Selecting chip moves to far left. Empty search hides cards and dates, showing Search Result / No Event. Gate limit ends list with PaginationHint 105:1869.

---

### Frame 5: `EventDetailsScreen / Payment` (`65:189`)
- **Dimensions**: 402 × 1034 (x: 1387, y: 75)
- **Variants/Descendants**:
  - `EventHeader` (`105:2034`): Back chevron + Title + CategoryBadge.
  - `Author / Header` (`90:282`): Initials avatar (40×40 `#D9D9D9`) + Name + Role.
  - `EventDetails / Body` (`74:1230`): Formatted body text.
  - `EventDetails / Metadata` (`90:358`): Date, Time, Location chips.
  - `DeadlineNotice` (`74:1248`): Clock icon + "Response Deadline" + date + countdown pill.
  - `AcknowledgementAction` (`65:1028`): Navy button with thumbs-up icon.
  - `AcknowledgementNotice / Waiting for 1` (`65:1037`): Notice with "See Details" link.
  - `ParticipationResponses` (`74:1328`): "Is your kid interested?" + Yes/No toggle + co-parent status.
  - `PaymentAction` (`80:1447`): Padlock icon + "Pay now" + amount.
  - `ProgressStepper / Payment` (`74:1366` / `86:58`): Acknowledge -> Payment -> Complete.
- **Verbatim Annotation (`08 | EventDetailsScreen / Payment`)**:
  > Payment layout: Acknowledge, Participation, PaymentAction, Stepper. Unlocks payment only when both acknowledged + both Yes + all required to-dos checked.

---

### Frame 6: `EventDetailsScreen / Task` (`86:119`)
- **Dimensions**: 402 × 1252 (x: 2681, y: 75)
- **Variants/Descendants**:
  - `TodoList` (`90:501`): To-Do List card with `TodoItem` rows.
  - Checkbox states: empty, checked by me, checked by other.
  - `TodoList / VisibilityHint` (`90:580`): `"Both parents can see this selection."`
- **Verbatim Annotation (`20 | EventDetailsScreen / Task`)**:
  > Either parent can tick any item. Untick only own tick before payment/completion/expiry.

---

### Frame 7: `EventDetailsScreen / Expired` (`65:732`)
- **Dimensions**: 402 × 740 (x: 2239, y: 75)
- **Variants/Descendants**:
  - `DeadlineNotice missed` (`90:414`): Red icon, `"Missed Deadline"`, `"Due: {date}"`.
  - Conflict line (`OD-07`, `U-08`): `"Conflict in decisions – Marked as not interested"`.
  - Late acknowledgement button + notice.
  - `ProgressStepper / Expired` (`80:1503`): Expired (red hollow dot) -> Acknowledge.
- **Verbatim Annotation (`19 | EventDetailsScreen / Expired`)**:
  > Replaces normal task/payment layout when expired. Only late acknowledgement permitted.

---

### Frame 8: `MoreScreen` (`140:1267`)
- **Dimensions**: 402 × 755 (x: 503, y: 1541)
- **Variants/Descendants**:
  - `AppHeader` (`94:1826`)
  - `MenuGrid` (`140:1566`, `140:1577`): 2 rows of 2 tiles (`MenuTile / Placeholder` `#D9D9D9`, 177×100, radius 20, label `"Coming Soon"`).
  - `LogoutButton` (`140:1592`): Text `"LOGOUT"`.
- **Verbatim Annotation (`24 | MoreScreen`)**:
  > Coming Soon tiles are inert. LOGOUT triggers confirmation dialog.

---

### Frame 9: `BottomNavigation` (`123:494`)
- **Dimensions**: 342 × 304 (x: 91, y: 1359)
- **Variants**:
  - `CALENDAR navbar` (`123:493`): Calendar tab active, Updates & More inactive.
  - `UPDATES navbar` (`123:492`): Updates tab active, Calendar & More inactive.
  - `MORE navbar` (`123:491`): More tab active, Calendar & Updates inactive.
- **Verbatim Annotation (`21.E | BottomNavigation`)**:
  > Fixed bottom pill. Active tab shows icon + label with navy wash background; inactive shows icon only.

---

### Frame 10: `SchoolClosureAlert` (`195:160`)
- **Dimensions**: 830 × 285 (x: 1802, y: 1592)
- **Variants**:
  - `Layout=Expanded` (`195:159`): Centred modal popup on 40% dim, red border `#C94C4C`, `"SCHOOL CLOSED"` + `"Snow Day Alert"` + body + `"I Acknowledge"` button.
  - `Layout=Compact` (`195:158`): Pinned banner below AppHeader (above EventHeader on details), `"SCHOOL CLOSED - Snow Day Alert"` + `"See Details"`.
- **Verbatim Annotation (`23.E | SchoolClosureAlert`)**:
  > Daily closure alert. Independent per parent. Expanded dismisses ONLY via "I Acknowledge" button.

---

### Frame 11: `StatusControls` (`162:127`)
- **Dimensions**: 194 × 60 (x: 1608, y: 1392)
- **Variants**:
  - `Property 1=Toggle` (`162:124`): Uncompleted state (thumb on left, track `#D9D9D9`).
  - `Property 1=StatusIcon, Property 2=Sample` (`162:126`): Interim check transition.
  - `Property 1=StatusIcon, Property 2=completed` (`162:125`): Completed green circle (`#27845B`) with white checkmark.
- **Verbatim Annotation (`22.E | StatusControls`)**:
  > Completion toggle component. Final transition locks completion irreversibly.

---

### Frame 12: `AcknowledgementDetails` (`65:1061`)
- **Dimensions**: 370 × 112 (x: 1829, y: 626)
- **Variants**:
  - Modal card with red close X icon (`#C94C4C`).
  - Per-parent acknowledgement status rows with timestamps or "Pending" clock.
- **Verbatim Annotation (`16 | AcknowledgementDetails`)**:
  > Popup overlay on 40% dim displaying both parents' acknowledgement timestamps.

---

### Frame 13: `CompletionPanel` (`80:1474`)
- **Dimensions**: 370 × 118 (x: 1822, y: 1363)
- **Variants**:
  - `CompletionControl` (`90:596`): Label `"Mark as complete"` + `StatusControls` toggle.
  - `CompletionPanel / Divider`
  - Integrated `ProgressStepper` (Short / Payment variants).

---

## 3. Fonts and Colours Observed

### Typography
- **Public Sans**:
  - 400 (Regular): Body text, metadata, hints, placeholders, inactive chips
  - 500 (Medium): EventStatus tooltip label, LegendItem labels
  - 600 (SemiBold): Month headings, card titles, date headings, button labels, active chip labels
  - 700 (Bold): Alert heading, EventCategoryBadge labels (`SCHOOL`, `IN-CLASS`, `OCCASION`), Progress value
- **Unbounded**:
  - 400 (Regular): Wordmark `"skool"` in `AppHeader` (32px) and `LoginScreen` (76.495px)

### Colors Observed vs Token Bindings
- Background: `#E5E5E5` (`--bg`)
- Surface: `#FFFFFF` (`--surface`)
- Primary Brand: `#05354D` (`--primary`)
- Text Primary: `#191C1B` (`--text`)
- Text Muted: `#72787D` (`--muted`)
- Text 2: `#42474D` (`--text-2`)
- Border: `#E5E5E5` (`--border`), Search/Toggle border `#D9D9D9` (`--border-2`)
- Chip / Selected Cell: `#F3F4F2` (`--chip`)
- Green Completed: `#27845B` (`--green`), `#D4E6DE` (`--green-tint`)
- Red Expired/Alert: `#C94C4C` (`--red`), `#F8C4C4` (`--red-tint`), `rgba(201,76,76,0.10)` (`--red-wash`)
- School Category: Figma uses `#498591` on Week dot/badge; overridden by **`#1B6775` everywhere** per OD-20.
- In-Class Category: `#719B50` (`--cat-inclass`)
- Occasion Category: `#B71ABA` (`--cat-occasion`)
- Progress Track: `#829AA6` at 50% (`--track`)
- Today Ring: `#244C65` (`--today-ring`)
- Active Nav Pill: `rgba(5,53,77,0.10)` (`--nav-active-bg`)
