# WorkRadar: PRD

## Name, tagline and feel
- **Name:** WorkRadar (alternatives: Morning Radar, TeamPulse, DayDeck). Tagline: *Your team's day, on one screen.*
- **Feel:** calm and plain, like a sharp chief of staff. Dark screen, one lime accent, short sentences, no jargon. It never shouts and never acts for you.

## 1. Problem statement
An engineering manager starts the day by opening Slack, Jira, GitHub and Email one by one to answer three questions: what matters most, what changed overnight, and who is stuck. It takes time, and the important item (a production alert nobody owns, a blocked teammate) can sit in a tab they open late. A stuck person costs the team a day. Existing tools each show one source, so the manager joins the picture in their head.

## 2. Target users
- **Primary:** engineering managers of a team of 5 to 12 who work across Slack, Jira, GitHub and Email.
- **Secondary:** tech leads who cover for the manager.

## 3. User personas
These three are assumed personas (see Assumptions), not interview findings.
| Persona | About | Wants |
|---|---|---|
| **Mohit, EM of a payments team (8 people)** | A launch is 3 days away; juggles meetings | To know in 2 minutes who is blocked and what needs his answer |
| **Priya, new EM (3 months in)** | Unsure what to look at first | A ranked list that explains why, so she learns what matters |
| **Dev, tech lead covering leave** | Takes over when the manager is out | A quick handover view of owners and workloads |

## 4. User journey
1. Opens WorkRadar at 9 am; the headline says the launch is at risk and why.
2. Reads the AI summary (every line names the items it is based on).
3. Checks the four tiles and trends against Friday.
4. Sees who is stuck on Team progress and the Workload bars.
5. Gives the unowned alert to the suggested person (Assign), or hands over work with "what if".
6. Snoozes noise, replies to a request (wording copied, never sent), marks finished work done.
7. Reviews "What I did today" before leaving.

## 5. Key pain points
- Four tools, four tabs, no shared priority.
- Unowned or blocked work is found late.
- Hard to see who has room before assigning.
- Tools that "rank" with AI cannot explain themselves, so managers do not trust them.
- Nothing records what the manager decided today.

## 6. Success metrics
| Metric | Target |
|---|---|
| Time to know the day's top risks | under 2 minutes (guess, to be timed with real managers) |
| Items shown with a reason in words | 100% |
| AI summary lines naming real items | 100%; falls back to a ready-made summary otherwise |
| Written acceptance checks passing | 27 of 27 (run in a real browser, 15 to 16 Dec) |
| Real AI: answers that obey the rules in testing | No made-up items in any test answer; injection message not obeyed (`tests/live-ai-results-2026-12-15.md`) |
| Managers who say they would use it weekly | 4 of 5 (guess, needs testing) |

## 6b. Competitors and market (short)
Tools like LinearB, Swarmia and Jellyfish measure how a team ships over weeks or report to executives; Slack AI recaps cover Slack only; Rovo and Glean answer questions you ask. From public pages, none combines a morning cross-tool page, a rules-based ranking explained in words, a checked AI summary and the manager's own actions with Undo. Full notes, sources and what could not be confirmed: `docs/COMPETITORS.md`.

## 7. MVP scope
**In:** one Dashboard; All work, Needs you, Done, Activity, Team and Search; fixed priority rules; AI daily summary with backup; Assign, Mark done, Snooze, Reply with Undo; what-if cards; phone layout. All data is pretend.
**Deliberate choice, mock data:** the data is hand-written to tell one clear story (a launch in 3 days, 3 people blocked, an alert with no owner), so every screen, test and demo is repeatable. Public datasets were considered and not used: they come from other companies and would not tell this story.
**Voluntary extra:** one online helper (`api/summary.js`) lets a real AI (Gemini) write the daily summary. It is checked against real item ids and falls back to a ready-made summary. It is the only integration; nothing reads real Slack, Jira, GitHub or email.
**Out for now:** real connections and sign-in, sending any message, several teams, settings, notifications.

## 8. Assumptions
- **Biggest limitation: the data is pretend.** WorkRadar reads no real Slack, Jira, GitHub or Email yet.
- Managers trust a ranking they can read more than one they cannot (design choice, untested).
- The AI only writes the summary; it never sets the order and never acts.
- The story is fixed at Mon 14 Dec 2026, 9 am IST so the demo is repeatable.
- No user survey was run; the pain points come from my own experience and desk research.
- Changes are saved in the browser only, for one person.
- **The AI can be busy or wrong.** Seen live: Google's model answered "busy" (503), and the app showed the ready-made summary with a small note instead of an error. Every AI line is checked against real item ids before it is shown.
- **Priority: blocked vs due today (Mohit's rule).** Work due today comes first. A block counts at full strength only when it holds up work due today or overdue; then the blocker and the stuck item both move up, and say why in words.
- **Blockers follow the real fix.** Moving a stuck item to someone else does not unblock it; the person it waits on has to finish. If the manager gives the blocking item to a working person, the waiting person shows as waiting (with a restart day), not stuck. If the blocking item is done, they are free.

## 9. Features (must-have vs nice-to-have)
| Must-have (built) | Nice-to-have (future) |
|---|---|
| Rule-based priority with a reason on every item | Manager-tunable weights |
| AI summary naming its items, with a safe backup | "Why this line" link on each summary line |
| Team progress, workload and who is stuck | Real calendars and leave |
| Assign (with workload before and after), Mark done, Snooze, Undo | Updating the Jira ticket from WorkRadar |
| Activity log and copy-only Reply | Morning email digest |
| What-if cards for leave, sickness, handover | Several teams and a roll-up |
| Search across all sources | Live updates and alerts |
| Phone layout, reduced motion | Real connections and sign-in |

Live: https://workradar-mohitkhandelwal.vercel.app · Code: https://github.com/mohitkhandelwal77/workradar

*Built by Mohit Khandelwal. Full future list: `docs/FUTURE_IMPROVEMENTS.md`.*
