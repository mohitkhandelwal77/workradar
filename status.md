# Status

Last updated: 16 Dec 2026 (session 4)

## Done
- Planning and rubric (deadline Sat 19 Dec). Persona: engineering manager of an 8-person payments team.
- Prompts 0 to 3: setup check, mock data (`js/data.js`, 46 items, 9 people), priority rules (`js/priority.js`, 5 of 5 test checks), locked design read.
- Prompt 4: app frame (menu, sources, launch card, header, About, address-based screens, phone bar, Ctrl K). 27 checks.
- Prompts 5 to 8: Dashboard, five what-if cards, Priority feed / Needs you / Done, item detail with Assign / Mark done / Snooze (Undo, saved in browser), Team, Search, source icons. Checks 40 / 38 / 31.
- Prompt 9: AI summary (`api/summary.js`, `prompts/summary-system.md`, `js/summary-check.js`, `vercel.json`) with a ready-made backup. 36 checks with a pretend AI. `tests/eval-set.md` is for the real AI after deploy.
- Prompt 9b: Dashboard v9 (summary banner, tiles with trend vs Friday and dots, compact what-if, Team progress, Workload, Needs an owner, person panel, phone top bar). Radar moved to the Team page.
- Fix round: Top work tile opens a "Top work" tab with exactly its items (9 then, 7 since the 16 Dec priority change); every filtered list says "Showing X of N · Show all N"; Assign / Mark done toasts link to Team / Done.
- Activity log and Reply: Activity screen (menu entry with count), "who got what today", Dashboard card with last 3 steps, copy-only Reply on Slack/Email items that ask the manager. 36 checks.
- Prompt 10: acceptance run, 35 of 35 pass (`tests/acceptance-results-2026-12-15.md`); `docs/ACCEPTANCE.md` updated (checks 20 to 23).
- PRD drafted: `docs/PRD.md`. AI workflow doc written: `docs/AI_WORKFLOW.md` (5 sections on top, running log as appendix).
- All four older test sets re-run after the last change: 40 / 38 / 31 / 36 pass. Nothing is half done in the code.

- Fix round 2 (16 Dec, from Mohit's hands-on test): blockers follow the real fix (blocker given to a working person = waiting person shows WAITING with a restart day; blocker done = free; assigning the blocked item itself warns and offers the blocker). Undo button on Activity steps. "How to read this screen" on the Dashboard. "Priority feed" renamed "All work". Toast wraps on phone. "Reset my changes" in Activity. 20/20 flow checks + 15/15 reset checks, `tests/fix-round-2-results-2026-12-16.md`.

- Ship it (16 Dec): public GitHub repo https://github.com/mohitkhandelwal77/workradar, commit "WorkRadar v1" (.claude, .env and design/_references left out; secret scan found nothing). `docs/DEPLOY.md` written.

- Competitor and market research written: `docs/COMPETITORS.md`, short section 6b in the PRD, ideas in `docs/FUTURE_IMPROVEMENTS.md`. Nothing new built (Mohit to decide).

- Demo script `docs/DEMO.md` and 6 README screenshots (`docs/img/`, taken on the live site) added 16 Dec.

- Mohit's priority change (16 Dec, logged in `docs/AI_WORKFLOW.md`): blocked vs due today rule in `js/priority.js`; Top work now 7; acceptance check 28. Screenshots in README re-taken after deploy.

## Decisions (Mohit's unless noted)
- Build everything first; Mohit tests once at the end from `docs/MOHIT_TEST_CHECKLIST.md` and sends all feedback together. No "next" stops between prompts.
- Activity log + Reply: new "Activity" menu entry plus last 3 on the Dashboard; Reply = editable template wording, copy only, never sent (template, NOT the AI, so "AI only writes the summary" holds); on-leave people keep the "assign anyway?" confirm; Reply only on Slack/Email items asking the manager.
- AI summary writes itself once when the Dashboard opens, plus Regenerate; it does not re-write after each action.
- No "1 minute" Snooze. Real connections, sign-in, keys and security are not built; listed in `docs/FUTURE_IMPROVEMENTS.md`.
- Source logos: one-colour icons. Search includes done and snoozed items. Team cards show a workload word.
- Workload words: FREE, BUSY (9+ pts), OVERLOADED (20+ pts or 5+ items), STUCK (has a blocked item), AWAY. Points = priority score x effort days / 10. Launch risk: High 3+ stuck, Medium 1-2, Low none.
- Who can take work: same skill first, then lightest load; an overloaded taker adds a day.
- Priority feed shows all open items ranked. Dark theme only. Story date fixed at Mon 14 Dec 2026, 9 am IST. Friday numbers on the tiles (6, 3, 1, 6) are pretend.
- Nikhil's change is its own item JI-232. Data: 46 items, 14 launch items, feed 42, Top work 7 (was 9 before the 16 Dec priority change).
- Blocker rule (Mohit OK'd 16 Dec): only a blocker the MANAGER reassigned counts as handled; GH-94 (Farhan, in review) still leaves Meghna blocked.
- Do not save to GitHub until Mohit says "Ship it".

## Files changed (this session)
- Fix round 2 changed: `js/model.js`, `js/priority.js`, `js/store.js`, `js/screens/actions.js`, `js/screens/dashboard.js`, `js/screens/parts/listview.js`, `activity-card.js`, `top5.js`, `css/styles.css`, rename in `app.js`, `feed.js`, `activity.js`, `done.js`; docs: checklist, ACCEPTANCE (24-26), PRD, README, DESIGN, AI_WORKFLOW; new `tests/fix-round-2-results-2026-12-16.md`.
- New: `js/screens/activity.js`, `js/screens/parts/activity-card.js`, `board.js`, `workload.js`, `owner.js`, `person-panel.js`, `docs/PRD.md`, `docs/MOHIT_TEST_CHECKLIST.md`, `tests/acceptance-results-2026-12-15.md`.
- Changed: `js/store.js` (activity log), `js/model.js` (board, statuses), `js/app.js`, `js/ui.js`, `js/screens/actions.js` (log, Reply), `dashboard.js`, `team.js`, `done.js`, `parts/kpis.js`, `summary.js`, `whatif.js`, `listview.js` (Top work tab, Reply, strip), `css/styles.css`, `index.html`, `js/data.js` (Friday snapshot), `docs/ACCEPTANCE.md`, `docs/AI_WORKFLOW.md`, `design/DESIGN.md`, `README.md`, `CLAUDE.md`.

## Open questions / waiting on Mohit
- Mohit: Claude runs the tests himself; Mohit only looks at the short list in `docs/MOHIT_TEST_CHECKLIST.md` (new section "Fix round 2") after "Ship it".
- PRD reviewed 16 Dec (Mohit): user-evidence line kept as is (honest, no survey); personas kept and labelled assumed; metrics updated (27 of 27 checks, live AI results); AI-busy risk and live links added. PRD done unless Mohit wants more.
- "Design tool" wording fixed 16 Dec: design made in Claude Design from Mohit's own Pinterest and social-media research.
- Answered 16 Dec: blocker rule OK (waiting, not stuck); add "Reset my changes" (built, in Activity); activity log already live and saved after refresh.
- Real Gemini TESTED 15 Dec (see above); was: needs "Ship it", then Mohit pastes `GEMINI_API_KEY` into Vercel himself, then run `tests/eval-set.md` by hand.

## Next
- Live: https://workradar-mohitkhandelwal.vercel.app (new address 15 Dec). Real AI works with `GEMINI_MODEL=gemini-3.5-flash-lite` (the default `gemini-flash-latest` answered 503). Results: `tests/live-ai-results-2026-12-15.md`.
- Open: eval case 6 (conflicting updates) by hand; case 3 wording is mild. Mohit may remove nothing else; old "sandy" domain is to be removed by him in Vercel > Domains.
- Deadline Sat 19 Dec; PRD due Fri 18 Dec.
