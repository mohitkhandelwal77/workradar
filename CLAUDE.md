# About me
- I'm Mohit Khandelwal, a product manager learning to build small web apps with AI. Not a developer: semi-technical, so lean non-technical.

# How to work with me
- Explain everything in plain English. Avoid jargon. If you must use a technical term, explain it in one short line.
- Ask me about the product and its users (what should happen, for whom), not about technology.
- Make sensible technical choices yourself. Tell me in one line what you chose and why.
- Keep answers short. You may question my decisions: suggest changes, don't just agree.
- Claude runs all tests; Mohit only takes a light look (docs/MOHIT_TEST_CHECKLIST.md). Build and test each step yourself in a real browser (1440x900, 1440x800, 390x844), add what he should check to that list, and keep going without waiting for "next".
- Before stopping, update status.md (done, decisions, files changed, next). After each important prompt, add a row to docs/AI_WORKFLOW.md.

# Project: WorkRadar
A web app for an engineering manager. One screen shows the team's day: top work, what happened today, what needs attention now, and who is blocked, without opening Slack, Jira, GitHub and Email one by one. Airtribe PM final assignment, due Sat 19 Dec 2026. It also goes in my portfolio, so it must look polished and say "Built by Mohit Khandelwal".

## Folders
- `index.html`: the front door of the app.
- `css/`: the styles. `js/`: the logic. `api/`: the one online helper that talks to the AI. `prompts/`: the AI's instructions.
- `docs/`: PRD, build plan, acceptance checks, AI workflow, deploy guide, VS Code prompts.
- `design/`: DESIGN.md, design system and screen pictures. `tests/`: test results and screenshots.

## Rules
- Keep it simple: plain HTML, CSS and JavaScript files that open in a browser. Nothing extra to install.
- All data is mock data in `js/data.js`. No real Slack, Jira, GitHub or Email connections.
- The priority order is worked out by fixed rules in `js/priority.js`, and every item shows its reason in words ("Blocked 2 days, due today"). The AI never decides the order.
- The AI only writes the daily summary. Every summary line must name the items it is based on, and they must be real items. If the AI fails, is slow, or names an item that doesn't exist, show the ready-made backup summary instead.
- The AI suggests, the manager acts: Assign, Mark done and Snooze are always the manager's own taps. The app never messages anyone.
- Assign, Mark done and Snooze are saved in this browser, with Undo.
- Never put passwords or secret keys in any file. The AI key lives only in Vercel's settings (GEMINI_API_KEY).
- All screens follow design/DESIGN.md. Dark theme only. design/prototype/ is a picture and behaviour spec: never copy its code. Respect "reduced motion": no animation for people who turn it off.
- GitHub and Vercel are live (shipped 15 Dec): github.com/mohitkhandelwal77/workradar. Save new changes to GitHub only when I ask or approve; never put keys in files.

## Session commands
- When I say **"end session"**: run the `end-session` skill. Save everything (status.md, docs/AI_WORKFLOW.md, any out-of-date docs), write docs/RESUME.md, and give me one prompt to paste into a new chat.
- When I say **"start session"** (usually with a pasted resume prompt): run the `start-session` skill. Read the project files, check they match the notes, tell me in 5 short bullets where we are, then wait.
- Run "end session" yourself, without waiting, when the conversation has become very long and you expect the context to run out soon. Say so in one line first.
- The skills live in `.claude/skills/end-session/` and `.claude/skills/start-session/`. If a chat doesn't know them, follow the steps in those files by hand.
