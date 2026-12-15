# Status

Last updated: 15 Dec 2026 (end of session 4)

## Live
- App: https://workradar-mohitkhandelwal.vercel.app (old "sandy" address removed by Mohit)
- Code: https://github.com/mohitkhandelwal77/workradar (public, "WorkRadar v1", everything pushed)
- Real AI: Gemini works. `GEMINI_API_KEY` (Secret) and `GEMINI_MODEL=gemini-3.5-flash-lite` are set in Vercel by Mohit. The default model name `gemini-flash-latest` answered 503, so a named model is used.

## Done
- Prompts 0 to 10: setup, mock data (46 items, 9 people), priority rules, app frame, Dashboard v9, what-if cards, All work / Needs you / Done, item detail with Assign / Mark done / Snooze (Undo, saved in browser), Team, Search, AI summary with backup, Activity log, copy-only Reply, acceptance run.
- Fix round 2 (Mohit's hands-on test): blockers follow the real fix (blocker given to a working person = waiting person shows WAITING with a restart day; blocker done = free; assigning the blocked item itself shows a Heads up note and offers the blocker). Undo button on Activity steps. "How to read this screen" on the Dashboard. "Priority feed" renamed "All work". "Reset my changes" in Activity. Phone toast wraps.
- Prompt 11 "Ship it": GitHub repo, Vercel deploy, `docs/DEPLOY.md`, live AI tested (`tests/live-ai-results-2026-12-15.md`: no made-up items, injection message not obeyed, fallback seen live).
- PRD reviewed and updated (27 of 27 checks, live AI result, mock-data choice, voluntary AI helper, competitors 6b, blocker and priority rules, assumed personas, honest "no survey").
- Competitor and market research: `docs/COMPETITORS.md` (market-size reports found were for "engineering software" in general, so not used).
- `docs/DEMO.md` (3-minute script) and 6 README screenshots in `docs/img/` (taken on the live site).
- Mohit's own priority change (logged in `docs/AI_WORKFLOW.md`): blocked work counts fully only when it holds up work due today. `blockedBase` 25 to 10, `blockedPerDay` 10 to 5, new `blockedDueToday` +35. Top work now 7 (was 9). Tested both ways.
- Design source corrected in `docs/AI_WORKFLOW.md`: made in Claude Design from Mohit's own Pinterest and social-media research.
- Tests last run: priority-test 5 of 5, main flow 20 of 20, Reset 15 of 15 (all after the priority change). Older "start number" checks now expect Top work 7. Acceptance doc has checks 1 to 28.

## Decisions (Mohit's unless noted)
- Claude runs all tests in a real browser (1440x900, 1440x800, 390x844); Mohit only does a light look (`docs/MOHIT_TEST_CHECKLIST.md`). No "next" stops between steps.
- Mock data on purpose (one clear story). Kaggle data rejected (breaks the story and the checks, needs his login). The AI helper is the only integration and is a voluntary extra.
- AI only writes the summary; fixed rules decide the order; the manager acts; the app never messages anyone.
- Blocker rule: moving a stuck item does not unblock it; only a blocker the MANAGER reassigned to a working person counts as handled (GH-94 in review still leaves Meghna blocked); blocker done frees the waiting person.
- Priority rule (above): due-today first, unless the block holds up due-today work.
- "Reset my changes" button in Activity: yes. Activity log is live and survives refresh (works).
- PRD: keep "no survey" line honest; keep personas, labelled assumed. No new features before the deadline; ideas stay in `docs/FUTURE_IMPROVEMENTS.md`.
- Reply is a template, not AI. Dark theme only. Story date fixed at Mon 14 Dec 2026, 9 am IST. Friday tile numbers (6, 3, 1, 6) are pretend.
- Workload words: FREE, BUSY (9+ pts), OVERLOADED (20+ pts or 5+ items), STUCK, AWAY. Launch risk: High 3+ stuck, Medium 1-2, Low none.

## Files changed this session (grouped)
- Logic: `js/model.js`, `js/priority.js`, `js/store.js`, `js/screens/actions.js`.
- Screens and style: `js/screens/dashboard.js`, `activity.js`, `feed.js`, `done.js`, `parts/listview.js`, `activity-card.js`, `top5.js`, `js/app.js`, `css/styles.css`.
- AI helper: `api/summary.js` (error reply now shows the Google error number, never the key).
- Docs and tests: `README.md`, `docs/PRD.md`, `COMPETITORS.md`, `DEMO.md`, `DEPLOY.md`, `FUTURE_IMPROVEMENTS.md`, `ACCEPTANCE.md`, `AI_WORKFLOW.md`, `MOHIT_TEST_CHECKLIST.md`, `RESUME.md`, `design/DESIGN.md`, `docs/img/*`, `tests/live-ai-results-2026-12-15.md`, `tests/fix-round-2-results-2026-12-15.md`.

## Open for Mohit (none blocking)
- Read `docs/DEMO.md` aloud once; tell Claude any awkward line.
- Optional: look through `docs/MOHIT_TEST_CHECKLIST.md` (Claude already ran every item).
- Not done: eval case 6 (conflicting updates) by hand; case 3 ("everyone blocked") wording is mild.

## Next
- Wait for Mohit's feedback on the demo script or anything else; fix, push, re-check the live site.
- Deadline: PRD due Fri 18 Dec, final Sat 19 Dec. Future ideas (not before deadline): copy-only nudge for PRs waiting over 24 h, 1:1 prep view, weekly trend.
