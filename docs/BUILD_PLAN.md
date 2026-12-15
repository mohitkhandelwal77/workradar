# Build plan

Deadline: Sat 19 Dec 2026. Each step ends with something you can open and check. Prompts for each step: docs/VSCODE_PROMPTS.md.

| Day | Step | You can check |
|---|---|---|
| Mon 14 | Setup check, mock data (Prompts 0-1); design directions in Claude Design | Top 5 items make sense |
| Tue 15 | Priority rules (2); design system + 5 screens; bring design in (3) | Ranked list makes sense; DESIGN.md exists |
| Wed 16 | Skeleton, Dashboard, Feed (4-6) | Screens open; numbers match the data |
| Thu 17 | Detail + actions, Search, states (7-8); AI summary (9); ship (11) | Live link; summary names real items |
| Fri 18 | Acceptance checks (10); PRD (2 pages) and AI Workflow PDFs (12) | All checks pass |
| Sat 19 | Demo video (5-7 min), submit | All 5 deliverables in |

## Rubric
Product Thinking 25% · UX & Interaction 20% · Working MVP 30% · AI Workflow 15% · Communication & Demo ~10%.

## Decisions made
- Persona: engineering manager of a 6-10 person team.
- Priority comes from fixed rules with a reason in words; the AI only summarises (same order every time, easy to explain).
- AI summary names its source items; backup summary when the AI fails (the demo never breaks).
- The AI suggests, the manager acts: no automatic messages or assignments.
- No AI search over old history (RAG) in v1: one team's day fits in one AI request.
- Plain HTML/CSS/JS, mock data, browser saving, no Supabase: nothing to install, fast to build.
- No survey: time goes to the app, which carries 50% of the marks.

## Open questions (product)
- What counts as "blocked" for long enough to show at the top? (Prompt 2)
- Should a snoozed item come back early if it becomes blocked or overdue?
