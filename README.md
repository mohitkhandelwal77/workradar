# WorkRadar

One screen for an engineering manager's day: top work, what happened, what needs attention now, and who is blocked, pulled together from Slack, Jira, GitHub and Email (mock data).

- **AI summary** that names its sources, with a backup when the AI is unavailable.
- **All work** ordered by clear rules, each item with its reason.
- **Search**, an **item detail** page, and **Assign / Mark done / Snooze** with Undo.
- **Activity** log of what the manager did today, and a copy-only **Reply** (the app never sends anything).

Built by **Mohit Khandelwal** with Claude Code, as the final assignment of Airtribe's Product Management Launchpad (Dec 2026).

Live: https://workradar-mohitkhandelwal.vercel.app · Code: https://github.com/mohitkhandelwal77/workradar · Design: _added after design_ · How it was built: `docs/AI_WORKFLOW.md`

## See it

![Dashboard: headline, AI summary, tiles and what-if cards](docs/img/1-dashboard.png)

**1. The day at a glance.** The headline says why the launch is at risk. The AI summary names the items it is based on, and the tiles compare with Friday.

![Assigning a blocked item shows a Heads up note](docs/img/2-blocker-heads-up.png)

**2. Fix the real blocker.** Moving a stuck item does not unblock it, so WorkRadar warns you and offers the item it is waiting for.

![The mandate item now shows WAITING, not blocked](docs/img/3-after-assign.png)

**3. See the effect at once.** After giving Nikhil's change to Arjun, Kavya shows WAITING with a restart day, and blocked people drop from 3 to 2.

![Activity log with Undo](docs/img/4-activity-undo.png)

**4. Every step is written down, and can be undone.**

![Team board](docs/img/5-team.png)

**5. Team progress and workload.** Who is stuck, who has room.

<img src="docs/img/6-phone.png" alt="Phone layout" width="260">

**6. Works on a phone.**

**Demo script (3 minutes):** `docs/DEMO.md` · **Competitors and market:** `docs/COMPETITORS.md` · **PRD:** `docs/PRD.md`

Run locally: open the folder in VS Code and open `index.html` (or use Live Server). Nothing to install.
