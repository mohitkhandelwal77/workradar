# WorkRadar design system (locked: v8, 14 Dec 2026)

The picture to match is `design/prototype/workradar-v8-prototype.html`. It is a Claude Design file:
read it as a **picture and a behaviour spec only**. Never copy its code; it needs a special viewer.
Build the real app in plain HTML, CSS and JavaScript from the rules below.

**Dark theme only.** There is no light mode and no theme switch.

---

## 1. Layout: one laptop screen (and a phone)

- The app fills the browser window: `height: 100vh`. Design size is 1440 × 900.
- **Left side menu**: 236 px wide. It stays still and never scrolls with the page.
- **Main area**: a large rounded sheet with a 12 px gap around it, 28 px corners and a 1 px border.
  Padding is 36 px at the top and 40 px at the sides. **Only this area scrolls up and down.**
- Space between sections is 24–28 px. Padding inside cards is 24 px. Use the 4-point scale for everything else
  (4, 8, 12, 16, 20, 24, 28, 32, 40).
- Phone (under 760 px wide), checked at 390 × 844:
  - Side menu becomes a top bar: logo, then a row of swipeable menu pills. Sources and the launch card are hidden. "Built by Mohit Khandelwal" moves to the bottom of the page.
  - Only the content scrolls; nothing may be wider than the screen (no sideways scrolling).
  - KPI tiles 2 × 2 without the dot grid. All rows stack in one column.
  - Team progress: one small card per person, name on top, five labelled cells below (each cell shows its stage name in small text).
  - Workload: bar on the first line, the text underneath. Needs an owner: titles wrap, buttons full width, at least 40 px tall.
  - Person panel and pickers open full screen; header fixed, list scrolls.

## 2. Colours

| Name | Value | Use |
|---|---|---|
| Page background | `#0B0C0F` | Behind everything |
| Sheet | `#111215` | The main scrolling area |
| Card | `#17181C` | Cards and tiles |
| Inset | `#1F2126` | Inputs, rows inside cards, empty bars |
| Line | `#25272D` | All 1 px borders |
| Text | `#EDEEF1` | Main text (never pure white) |
| Muted text | `#A3A7B1` | Secondary text |
| Faint text | `#8B909B` | Labels and timestamps |
| **Accent (lime)** | `#B5D84E` | Selected tab underline, active menu bar, buttons, small dots. **Never a large fill.** |
| Accent tint | `rgba(181,216,78,.10)` + lime border | Highlighted tile or card (for example "Who is blocked", launch day) |
| Contrast panel | `#EDEEF1` card, `#0B0C0F` text | Only for "Needs you" and the item detail panel, so they pull the eye |

**Status colours.** Always use words too; colour is never the only signal.

| Meaning | On dark | On the light contrast panel |
|---|---|---|
| Alert (red) | `#FF5A7A` | `#B4203F` |
| Blocked (amber) | `#FFB547` | `#8A5300` |
| Needs you (lime) | `#B5D84E` | `#4D6B00` |
| Due or waiting on review (blue) | `#7AA2FF` | `#2A4BC4` |
| Done (green) | `#10B981` | `#05704F` |

**People avatar colours.** Each avatar is a coloured circle with a **near-black `#111` letter**, never coloured text.

| Person | Colour |
|---|---|
| You (Mohit, shown as "Y") | `#B5D84E` |
| Arjun | `#93C5FD` |
| Kavya | `#F9A8D4` |
| Rohan | `#6EE7B7` |
| Ishaan | `#C4B5FD` |
| Meghna | `#FDBA74` |
| Farhan | `#67E8F9` |
| Tara | `#FDE047` |
| Nikhil | `#CBD5E1` |

**Source icons** (small, 13–16 px, one colour, never enlarged or redrawn): the Slack, Jira and GitHub marks from the Simple Icons set, and a plain envelope for Email. Colours: Slack `#8AA2FF`, Jira `#2DD4BF`, GitHub `#FFB547`, Email `#F472B6` (on the light panel use `#2A2D35`). The logos belong to their owners; they only say where a pretend item came from. The SOURCES label in the menu reads "Sources · demo data".

**Contrast rule:** body text must be at least 4.5:1 against its background. Never put coloured text on a fill of the same colour.

## 3. Type

- **Inter** (400, 500, 600, 700) for everything.
- **Geist Mono** (500, 600) for item ids such as `JI-231`.
- **Instrument Serif italic** for one accent phrase in the page title, for example *"right now"*.
- Load them from Google Fonts with `display=swap`.

| Style | Size | Notes |
|---|---|---|
| Page title | 30 px, weight 700 | |
| Big number | 40 px, weight 600 | Tight letter spacing |
| Card heading | 14–17 px, weight 600–700 | |
| Body | 13–14 px | Line height 1.5 |
| Small | 12 px | |
| Label | 11 px, weight 600–700 | CAPITALS, 1–1.2 px letter spacing |

Nothing smaller than 11 px.

## 4. No overlapping, no wrapping (hard rules)

- Chips, tags, status pills and button labels are always **one line**: `white-space: nowrap; flex: none`.
- Long titles in lists shorten with "…" on one line. Full titles show in the detail panel.
- Nothing is placed on top of text with `position: absolute`. The only exceptions are the Undo toast and the switch knob.
- A row that runs out of space wraps whole buttons onto the next line; it never squeezes text.

## 5. Components

- **Side menu**
  - Logo "WorkRadar" at the top, then menu rows 46 px tall with an icon, a label and a count on the right.
    The active row has a lime bar on its left and a faint lime wash.
  - Menu items: Dashboard, All work, Needs you, Done, Team, Search (`Ctrl K`).
  - Then **SOURCES**: Slack, Jira, GitHub and Email, each with its icon and count. Clicking one filters the feed.
  - Then one **launch callout** card: "UPI AutoPay · Thu 17 Dec", "4 of 14 tasks done", a progress row and the blocked people's avatars.
  - At the bottom: **Built by Mohit Khandelwal**, which opens an About panel.
- **Header**
  - Small CAPS crumb ("MON 14 DEC · 9:00 AM · PAYMENTS TEAM"), the page title with its serif accent phrase, and a "Search work… Ctrl K" box.
- **KPI tile**
  - Big number, then a CAPS label, then a thin divider, then one line of detail, plus avatars where they help.
    The whole tile is a button.
  - One tile can be highlighted with the accent tint.
- **Team radar** (dashboard hero)
  - Three columns read left to right: **NEEDS YOU TODAY** (red), **THIS WEEK** (amber), **ON TRACK · AWAY** (lime).
  - Each column has a 3 px coloured bar on top, a dot, the label on one line and a count on the right.
  - Person cards show the avatar, name and a short status line.
  - Clicking a person opens a full-width panel below the columns with:
    - avatar, role and status chip
    - one-line note
    - the chain "Kavya · JI-231 → waits on → Nikhil (on leave)"
    - their open items with "Open →"
- **Needs you panel** (contrast card)
  - Up to 3 cards. Each card has:
    - a status chip (ACT NOW / TODAY / ANSWER), the item id and the sender
    - a short title
    - **Open** and **Snooze 1 h** buttons
  - "See all N" opens the Needs you page.
- **This week strip**
  - 4 day cards (Mon to Thu). Each holds up to 3 one-line items, each with a source icon and the owner avatar.
  - Thursday (launch day) uses the accent tint.
- **Feed row**
  - Avatar, then the title on one line, then a reason line in the status colour (for example "Kavya · Blocked 2 days · Nikhil is on leave").
  - A score bar and the score number sit on the right.
- **Tabs**
  - Underline style: All · Blocked · Due today · Mentions me, each with its count.
  - The active tab has a 2 px lime underline.
- **Detail panel** (contrast card, right of the list)
  - Top line: id · source on the left, the **status chip** on the right (dot, tinted fill, border, CAPS text, one line).
  - Then title, owner, a "Why it ranks here" box, full text and a short timeline.
  - Then Assign, Mark done and Snooze.
- **Assign picker**: a list of avatars with names. Nikhil is shown as "on leave" and needs a confirm.
- **What-if card**: "Nikhil is back on Wednesday", an on/off switch, "People blocked" and "Launch risk" numbers, and one line explaining what changed.
- **Toast**: dark pill at the bottom centre, for example "Marked done · JI-245", with **Undo**. Stays for 5 seconds.
- **Empty states**: a calm icon, one line and one next step. Examples:
  - "All clear. Nothing needs you right now."
  - "Nothing matches 'xyz'. Try a name or a source."

## 6. Motion

- Never linear: use ease-out for things that appear, and a small spring (under 5% overshoot) only for things you press.
- Timings:

| What | Duration |
|---|---|
| Press | 90–120 ms (buttons scale to 0.96) |
| Hover | 160 ms |
| Menus | 200–240 ms |
| Panels | 300–350 ms |
| Done tick | about 470 ms |

- Cards rise in with a 30–40 ms stagger, first 5 only.
- KPI numbers count up on load.
- The "Needs you today" avatars have a slow soft pulse.
- `prefers-reduced-motion: reduce` turns **all** animation off.

## 7. Screens (all must exist)

1. **Dashboard (v9, approved 14 Dec)**. Picture: `design/prototype/workradar-v9-dashboard.html`. Every part leads to an action; nothing is there just to look at. Top to bottom:
   - Header: CAPS crumb ending "LAST SYNCED 6 MIN AGO", headline sentence, search box.
   - AI summary as one slim banner (first line + "Read all 5 lines →" which expands it).
   - 4 KPI tiles: big number, trend vs Friday (▲ ▼ —, coloured), one detail line, a 6×4 dot grid that fills in on load. "Who is blocked" has a red tint. Each tile opens its list.
   - **What if…** card: chips (Today as it is · Nikhil is back on Wednesday · Farhan is out sick today, plus the app's other presets), "People stuck" and "Launch risk" numbers, one line explaining the change. Picking a chip updates the board, workload, tiles and headline live.
   - **Team progress** board (left, wider): people down the side; columns Blocked, Not started, In progress, In review, Done with totals in the header. Coloured count cells (red, grey, blue, violet, green); "–" for zero. Rows of stuck people tinted red. Click a person -> person panel; click a number -> person panel filtered to that stage.
   - **Workload** chart (right): one horizontal bar per person, length = workload points, colour = status. Dashed marks at Busy (9) and Overloaded (20). Text "25 pts · 3 items · STUCK". Legend underneath. Click a bar -> person panel.
   - **Needs an owner**: only real work with no owner (today EM-3, JI-250, JI-261). Each shows id, source, due, title, and "Suggested: <person> · same skill · <status> after". Buttons: "Assign to <person>" (lime) and "Someone else ▾" (dropdown of people). One line underneath: "18 more have no owner but are FYI messages, so they don't need one" with Show them.
   - Bottom row: Needs you panel (light contrast card) and Top 5 of the priority feed.
   - Team radar and This week strip are no longer on the dashboard: the radar moves to the Team page.
   **Person panel** (opens from the right, 460 px, over a dim backdrop; full screen on a phone): avatar, name, role, status pill, open count, workload points, close ✕. Items grouped by stage; each item shows source dot, id, due pill, title, note line, and buttons Reassign ▾ / Snooze till 9 am / Open →. Finished items show only Open. Reassign ▾ opens a list of people (same skill first, then lightest load, person on leave greyed) with "same skill · busy after" in the status colour. The header stays fixed; only the list scrolls.
   **Workload status words** (Mohit approved with v9): FREE (green), BUSY 9+ points (blue), OVERLOADED 20+ points or 5+ items (amber), STUCK = has a blocked item (red), AWAY = on leave or out sick (grey). Stuck is no longer counted as Overloaded.
   Every Assign, Reassign and Snooze updates every count on the page at once and shows a toast with Undo for 5 seconds.
2. **All work** (was "Priority feed"):
   - tabs
   - list on the left, detail panel on the right (selecting a row fills the panel; the URL changes to `#/item/<id>`)
3. **Needs you**: the same list and panel, showing only what needs the manager.
4. **Done**: items finished since Friday, each with Undo. The "Done since Friday" tile opens it.
5. **Activity** (added 15 Dec, after v9): menu entry with a count between Done and Team. "Who got what today" card, then the steps of today, newest first (time, what, item, "Now: with Arjun · in progress"). The Dashboard shows the last 3 in "What I did today". Reply (Slack/Email items that ask the manager) is a copy-only box in the item panel; the log says "(not sent)".
5b. **Team**: the left-to-right team radar (moved here from the dashboard) above a grid of 8 person cards with status chip (BLOCKED / BLOCKING 2 / WORKING / ON LEAVE), note, open-item count and Open.
6. **Search**: a box with filters, results with the matched words highlighted, and Ctrl+K from anywhere.
7. **Empty and error states**: no results, all clear, and AI summary unavailable (shows the backup summary with a small note).
