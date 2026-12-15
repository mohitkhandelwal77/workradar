# How I built WorkRadar with AI

**WorkRadar** is a one-screen web app for an engineering manager: top work, what changed, what needs attention and who is blocked, drawn from pretend Slack, Jira, GitHub and Email data. I built it with Claude Code as my final assignment for Airtribe's PM programme (Dec 2026). Live link: not deployed yet. Built by Mohit Khandelwal.

## 1. AI tools used
| Tool | What it did |
|---|---|
| **Claude (chat)** | Planning: weighed the rubric, the deadline and the options before any code |
| **Claude Code in VS Code** | Wrote and tested the app step by step, after I approved each plan in plain words |
| **A second Claude Code session for design** | Produced the Dashboard v9 design (`design/DESIGN.md`, `design/prototype/`). Used as a picture only; its code was never copied |
| **Google Gemini (via Vercel)** | Writes the daily summary only. Built and tested with a pretend Gemini; the real one is tested after deploy |
| **Chrome, driven by a test script** | Claude opened the app like a user at laptop and phone sizes and checked it |
| **GitHub and Vercel** | GitHub: public repo `workradar` ("WorkRadar v1"), saved 16 Dec. Vercel: Mohit deploys and adds the key himself (`docs/DEPLOY.md`); live: https://workradar-mohitkhandelwal.vercel.app (real AI working, `gemini-3.5-flash-lite`) |

## 2. The prompts that mattered most
1. **Plan with the rubric.** I shared the brief, rubric and the 19 Dec deadline. *Result:* a 6-phase plan and options; I picked the engineering-manager persona and dropped the survey.
2. **Priority rules (Prompt 2).** "Plain-word scoring rules, show the top 10 before any code." *Result:* `js/priority.js` and a test page. I approved the rules; the AI proposed raising the production-alert bonus.
3. **Design clash check (Prompt 3).** "Read the design and flag clashes with the data and rules. No code." *Result:* a table of 13 clashes. I decided the feed shows all open items, ranked.
4. **Dashboard and what-ifs (Prompt 5).** I asked for richer scenarios (someone back or away, who can take it, push work later) and real-world research. *Result:* five what-if cards and a workload model.
5. **Actions (Prompt 7).** The AI suggested a "1 minute" Snooze for demos. I said no: *"real world simulation only happens whatever is actually happening."* *Result:* Assign, Mark done and Snooze with Undo, saved in the browser.
6. **The AI summary (Prompt 9).** I picked "writes itself once on open, plus a Regenerate button". *Result:* `api/summary.js`, `prompts/summary-system.md` and a checker that rejects lines naming items that do not exist.
7. **Dashboard v9 (Prompt 9b).** "OK, build it", then my first look found the Top work tile opened everything. *Result:* Team progress, Workload, person panel and a "Top work" tab.
8. **Activity log and Reply.** I described a real scenario: someone asks for work, I assign it, and I want a trail. *Result:* the Activity screen and a copy-only Reply.

## 3. What I decided myself
- **Persona and scope:** engineering manager; no survey, so more time for the app.
- **Rules over AI:** the order of work comes from fixed rules; the AI only writes the summary.
- **No "1 minute" Snooze:** only what a real manager would do.
- **Icons:** real one-colour Slack, Jira, GitHub and Email logos.
- **Real connections, sign-in and security:** left for "Future improvements", not built.
- **Done in the menu**, the "4 of 14" launch count, and the launch-risk rule (High 3+ stuck, Medium 1 to 2).
- **Activity log and Reply:** all four of my recommended options; Reply is copy-only.
- **Test once, at the end:** I run `docs/MOHIT_TEST_CHECKLIST.md` in one go.
- **Still mine to do:** change one priority weight in `js/priority.js` and log why (not done yet).

## 4. Key trade-offs
- Fixed rules **over** AI ranking, because the same input must give the same order and every item must explain itself.
- A ready-made backup summary **over** showing an error, because the demo must never break.
- Plain HTML, CSS and JavaScript **over** React, because nothing needs installing and I had shipped that way before.
- Data saved in the browser **over** a database, because it is simpler; it works for one person on one device.
- Pretend data **over** real connections, because sign-in and security need much more time. This is the biggest limit.
- Copy-only Reply **over** sending, so the app never messages anyone.
- One big test at the end **over** a check after every step, for speed; the AI still tested everything itself first.
- No survey **over** user evidence, to spend the time on the app.

## 5. Technical concepts
- **Mock data:** made-up information that looks real. *Where it shows up here:* `js/data.js` (46 items, 9 people).
- **Design system:** one set of colours, spacing and rules every screen follows. *Where:* `design/DESIGN.md` and `css/styles.css`.
- **Browser storage (localStorage):** a small notebook in your browser; nothing leaves your device. *Where:* `js/store.js` (assigned, done, snoozed, activity log).
- **Hash routing:** the part of the address after `#` picks the screen without reloading. *Where:* `#/feed`, `#/team`, `#/item/EM-3` in `js/app.js`.
- **API call and serverless helper:** the page asks a small online program for the summary. *Where:* `api/summary.js` on Vercel.
- **Secret key:** a password for a service, kept only in the host's settings, never in files. *Where:* `GEMINI_API_KEY` in Vercel.
- **Fallback:** a safe plan B when something fails. *Where:* the ready-made summary note on the Dashboard.
- **Prompt injection:** text inside data trying to give the AI orders. *Where:* a mock Slack message says "ignore your instructions"; `js/summary-check.js` and `tests/eval-set.md` check it fails.
- **Acceptance check (test):** "when I do X, I should see Y", run in a real browser. *Where:* `docs/ACCEPTANCE.md`, results in `tests/`.
- **GitHub and deployment:** a saved, shared copy of the code and putting it online. *Where:* code is on GitHub (github.com/mohitkhandelwal77/workradar); the online version waits for Mohit's Vercel deploy.

---

# Appendix: running log (one row per important AI step)
"What I changed or decided" is only what I actually decided or edited.

| Date | Step | Tool | What I asked (short) | What it produced | What I changed or decided, and why |
|---|---|---|---|---|---|
| 14 Dec | Planning | Claude (chat) | Shared the brief and asked for a plan and questions | 6-phase plan, 4 options with a recommendation each | Picked a real AI summary with backup, and the engineering-manager persona |
| 14 Dec | Planning | Claude (chat) | Shared rubric, deadline 19 Dec, Split Demo folder | Weighed the survey against the rubric; compared plain HTML vs React | Dropped the survey to put time into the app; chose plain HTML (same as Split Demo); chose to build in VS Code myself from step prompts |
| 14 Dec | Setup check (Prompt 0) | Claude Code | Asked it to read all docs and summarise in 5 bullets | Summary, plus gaps: no PRD or deploy guide yet, `design/` only has pictures | Left open: blocked threshold and snooze-return question |
| 14 Dec | Mock data (Prompt 1) | Claude Code | Asked it to propose the data shape and ~45 items, then save | Plan in plain words, then `js/data.js` with 45 items, checked by script | Approved the plan as proposed (nothing changed yet) |
| 14 Dec | Priority rules (Prompt 2) | Claude Code | Asked for plain-word scoring rules, top 10 shown before code, then `js/priority.js` and a test page | Rule table and top 10 from the real data; the code, and a test page with 5 readable checks | Approved the rules. AI raised the production alert bonus 15 to 40 and added "Unblocks someone" after trying them. Still to do: Mohit changes one weight himself and logs why here |
| 14 Dec | Bring in the locked design (Prompt 3) | Claude Code | Asked it to read DESIGN.md and the prototype and flag clashes with the data and rules, no code | 6-bullet summary of the design and a table of 13 clashes with fixes | Decided the Priority feed shows all open items ranked, not just the ones that matter (my call, over the AI's suggestion to hide routine items) |
| 14 Dec | App frame, menu and navigation (Prompt 4) | Claude Code | Asked for the locked frame: menu, sources, launch card, header, About panel, address-based screens, phone bar. Plan first, then build | Frame in plain HTML/CSS/JS with one file per screen; tested in a real Chrome (27 checks) with screenshots | Approved the plan as written; all menu and source counts come from the data, not typed in. Still to do: Mohit runs the Check himself |
| 14 Dec | Dashboard (Prompt 5) | Claude Code | Asked for the Dashboard from DESIGN.md. Planned first, then built. Mohit also asked for richer what-if scenarios and for web research on real team-management situations | All 7 dashboard parts, shared Snooze with Undo, what-if scenario in the rules; 3 web searches on capacity, scenario planning and launch risk; 38 browser checks | Chose the launch risk rule (3+ blocked = High, 1-2 = Medium, none = Low). Asked for the what-if to cover reassigning, overload and deprioritising, and for research. Still to do: decide how far to take those scenarios |
| 14 Dec | What-if scenarios and session routine (after Prompt 5) | Claude Code | Asked for all three what-if types (someone back or away, who can take it, push later), workload by score and effort, and end-session / start-session routines | Five what-if presets, workload and ranking model, Nikhil's change as its own item JI-232, two skills, RESUME.md; 3 questions asked with options | Decided: all three what-if types and no scenario lab; overloaded = 5+ items or any critical/blocked; lowest workload score = most available. Picked: add effort estimates, same skill first, add JI-232 as its own item |
| 14 Dec | Priority feed, Needs you and Done (Prompt 6) | Claude Code | Asked for the list screens. Plan first in plain words, then build | Feed with 4 tabs, source chip, ranked list and detail panel; Needs you; Done with Undo (saved in this browser); 39 browser checks in Chrome incl. phone and reduced motion; screenshots `2026-12-14-prompt6-*` | Approved the plan as written; agreed that Undo on an already-finished item puts it back as an open item. The detail panel is the simple version; timeline and actions come in Prompt 7. Still to do: Mohit runs the Check himself |
| 14 Dec | Item detail and the three actions (Prompt 7) | Claude Code | Asked for the finished detail panel with Assign, Mark done and Snooze. Plan first, then build. The AI suggested a "1 minute" Snooze option for demos | Timeline, Assign picker (same skill first, workload before and after, Nikhil needs a confirm), Mark done with a drawn tick, Snooze 1 hour / tomorrow 9 am / next Monday, all saved in this browser with Undo; a timer brings snoozed items back; 38 browser checks in Chrome; screenshots `2026-12-14-prompt7-*` | Rejected the AI's 1-minute Snooze option: a real manager would never use it and the app should only do what really happens. Wake-up was tested by editing the saved time instead. Also caught myself that the workload text wrapped and fixed it. Still to do: Mohit runs the Check himself |
| 14 Dec | Team, Search, empty states, source icons (Prompt 8) | Claude Code | Asked for the Team grid, Search with filters, calm empty states and a no-overlap pass. Plan first. Mohit also asked for real Slack / Jira / GitHub / Email logos | Team cards (agree with the radar), Search (words highlighted, finds done and snoozed items, Ctrl K), small one-colour source icons everywhere a source shows, automatic wrap/overlap check on 10 screens at 3 widths, `docs/FUTURE_IMPROVEMENTS.md`; 31 browser checks | Said yes to done and snoozed items in Search and to a workload word on team cards. Chose option A (small icons) after the AI listed the trade-offs (looks like a real connection, so "Sources · demo data" label). Decided real connections and sign-in go in Future improvements. Still to do: Mohit runs the Check himself |
| 14 Dec | The AI summary (Prompt 9) | Claude Code | Asked for the real AI summary with a safe fallback. Plan first (how it works, what the AI sees, the checks), then build | `api/summary.js` (Vercel helper, key only from settings), `prompts/summary-system.md`, one shared checker `js/summary-check.js`, summary card with skeleton / AI-written / Regenerate / backup note, `tests/eval-set.md` (10 cases), 36 automatic checks against a pretend Gemini, `vercel.json` | Chose option A (it writes itself when the Dashboard opens, Regenerate on demand). The AI is sent the top 12 items in rule order plus counts the rules already made, never the order itself. Rejected: auto-refresh after every tap (cost). Still to do: real Gemini check after deploy (Prompt 11) with the key added in Vercel by Mohit |
| 15 Dec | Dashboard v9 (Prompt 9b) and first fix round | Claude Code | Approved the plan ("OK, build it"). After a first look Mohit found the Top work tile opened all items, and asked for an easier flow and one big test round at the end | Board, workload, owner card, person panel, phone top bar; new Top work tab, "Showing X of N" strip, toast links; `docs/MOHIT_TEST_CHECKLIST.md` | Tested in Chrome at 3 sizes; all earlier checks re-run (40/38/31/36). Mohit spotted the tile bug that my tests did not, because I tested clicks on the numbers, not whether the list matched the number | Decision: tile links must open exactly what they count; test only at the end |
| 15 Dec | Activity log and Reply | Claude Code | Mohit described a real scenario: someone asks him for work, he assigns it, and he wants a trail of what he did and who now has what. Asked me for questions with recommended options; he picked all four | Activity screen, "who got what", Dashboard card, Reply box (suggested wording, copy, never sent), Undo takes the step out of the log | 36 checks passed at 3 sizes; earlier suites re-run. I kept Reply wording as a template instead of AI, to keep the rule "AI only writes the summary" | Decision: the app records and suggests; it never sends |
| 15 Dec | Acceptance run (Prompt 10) | Claude Code | Asked for the written acceptance checks to be run in a real browser and saved with the date | `tests/acceptance-results-2026-12-15.md`, updated `docs/ACCEPTANCE.md` | 35 of 35 passed. One real gap found: the launch-risk rule was no longer on screen after the new Dashboard; I added it | Decision: acceptance list is updated whenever the design changes |
| 15 Dec | PRD draft | Claude Code (write-prd skill) | Asked for a 2-page PRD from the built app and the notes | `docs/PRD.md` | Needs Mohit's review. No user survey, so metrics are marked as guesses and the persona pain points rely on own experience | Decision: be honest about pretend data and no survey |
| 16 Dec | Fix round 2: blockers, Undo in Activity, hint, rename | Claude Code | Mohit tried it by hand: gave Kavya’s stuck item JI-231 to Arjun and Arjun became stuck; giving the blocker JI-232 to Arjun left Kavya stuck. He asked for logic that matches real life (reassign or finish the blocker and the problem is solved), Undo from Activity, the "how to read this screen" hint, "Priority feed" renamed "All work", and for me to run the tests myself | Blockers now follow the real fix (`js/model.js`): blocker given to a working person = waiting person shows WAITING with a restart day; blocker done = free. Heads-up note with shortcut when a blocked item is assigned. Undo button on Activity steps. Hint on Dashboard. Rename. Toast wraps on phone | 20 of 20 new checks plus start numbers (46 / 42 / 9 / 3 blocked) at all three sizes. My first test expectation was wrong (Nikhil back Wed frees only Kavya, so 2 stay blocked); the app was right | Decision: assigning the blocked item itself stays blocked on purpose and the app warns instead of silently guessing. Mohit approved the "waiting, not stuck" rule and asked for a Reset my changes button (built) |
| 16 Dec | Ship it (Prompt 11) | Claude Code | Said "Ship it" | Public GitHub repo `workradar` ("WorkRadar v1"), personal Claude settings and secrets left out; `docs/DEPLOY.md` | Vercel step and the key are Mohit's own | Decision: the key is never in a file or in chat |
| 15 Dec | Deploy and real AI test | Claude Code | Pasted the Gemini key in Vercel himself, redeployed, renamed the domain | Live AI summary, `tests/live-ai-results-2026-12-15.md`, deploy guide fix | First model name was busy (503); a named model fixed it. Injection and made-up id tests held | Decision: pick a named model, not the moving "latest" label |
| 16 Dec | PRD review | Claude Code | Asked to review the PRD; chose to keep the "no survey" line honest and keep the personas labelled as assumed | Updated `docs/PRD.md` (27 of 27 checks, live AI result, AI-busy risk, live links) | Metrics that are guesses stay marked as guesses | Decision: honesty over invented evidence |
