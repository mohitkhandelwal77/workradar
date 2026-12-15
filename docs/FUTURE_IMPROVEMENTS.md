# Future improvements (for the PRD and the demo)

WorkRadar v1 is a working MVP on pretend data. This is what would turn it into a real product, in the order I would do it.

## 1. Real connections (the biggest gap)
- Sign in with each tool (Slack, Jira, GitHub, Email) so WorkRadar reads the manager's real messages, tickets, pull requests and mail.
- What it needs: each service's sign-in approval screen, a small server to keep access tokens safe, secret keys kept only in the host's settings (never in files), and a clear "what we read" screen for the manager.
- Security work that comes with it: read-only access first, encrypted storage of tokens, a way to disconnect and delete everything, and a check with the company's security team.
- Keep the rule: the app reads, the manager acts. It still never messages anyone.

## 2. Two-way actions, still by the manager's own tap
- Assign in WorkRadar updates the Jira ticket; Mark done closes it; a one-tap "ask for a status" opens a pre-written Slack message that the manager sends themselves.

## 3. Live updates and alerts
- Refresh in the background and show a quiet "3 new" badge; a morning digest by email.

## 4. Better priority rules
- Let each manager tune the weights (for example "production alert +40") in a settings page, and show how a change moves the ranking.
- Learn from what the manager snoozes and assigns, but keep every score explained in words.

## 5. More people, more teams
- Several teams and a "my manager's view" roll-up; real calendars and leave from the HR tool, so "on leave" is not typed in.

## 6. Quality and trust
- Real-user testing with 5 engineering managers, and a measured "minutes saved each morning".
- A wider AI test set (the 10 cases in `tests/eval-set.md` are the start) and a visible "why this line" link on every summary line.

## From the competitor research (15 Dec)
- Copy-only nudge when a pull request waits over 24 h (never sent).
- 1:1 prep view per person.
- Weekly trend, not only today vs Friday.
- Details: `docs/COMPETITORS.md`.
