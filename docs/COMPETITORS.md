# Competitors and market (desk research, 15 Dec 2026)

Method: web search and reading vendor and comparison pages. No interviews, no paid reports. Pricing moves often, so treat it as positioning, not quotes. Where I could not confirm something, it says so.

## Who else helps an engineering manager see the day?
| Tool | What it is built for | Who it serves | Where WorkRadar differs |
|---|---|---|---|
| **LinearB** | Delivery metrics (DORA, cycle time) and pull-request automation (gitStream). Has a free tier. | Engineering managers and directors | It measures how the team ships over weeks. WorkRadar answers "who is stuck today and what needs me now". |
| **Swarmia** | Broad engineering effectiveness: metrics, developer-experience surveys, team working agreements, nudges in Slack or Teams. Published per-engineer pricing. | Teams and leaders who want team-owned improvement | Strong on long-term habits. No single morning page that ranks today's work with a plain-words reason. |
| **Jellyfish** | Where engineering money and effort go; board-level reporting. Targets organisations of about 200+ developers; trial only. | VPs and CTOs, finance | A different buyer and question. Too heavy for an 8-person team. |
| **Slack AI recaps** | Daily summaries of chosen Slack channels. | Anyone in Slack | Slack only. It does not see Jira, GitHub or email, and does not rank or say who is blocked. |
| **Atlassian Rovo, Glean** | AI search and answers across work apps (Jira natively, Slack and GitHub through admin-set connectors). | Whole company | Answers questions you ask. WorkRadar tells you what to look at before you ask. |

## The gap WorkRadar targets (from what I read)
No tool I found combines all four: (1) one morning page across Slack, Jira, GitHub and email, (2) a ranking from fixed rules with the reason on every item, (3) AI limited to a checked summary, (4) the manager's own actions (Assign, Done, Snooze) with Undo and a log. This is my reading of public pages, not a guarantee; a vendor may have this inside a paid tier.

## Market size: what I could and could not confirm
- The market-research reports I found size "engineering software" as a whole (design, simulation, CAD). That is **not** our market, so I do not quote those numbers.
- One summary page claimed about 12% yearly growth for "engineering management software". I could only see a snippet, so treat it as **unverified**.
- What is safe to say: engineering-intelligence tools (LinearB, Swarmia, Jellyfish) are an established, crowded category with published comparisons and per-developer pricing, and big platforms (Slack, Atlassian, Glean) are adding AI recaps and cross-app search. That shows the need exists and that the big vendors are moving toward it.

## What this suggests (not built; Mohit decides)
| Idea | Seen in | Fit for WorkRadar |
|---|---|---|
| "Why this line" link on each summary line | Trust theme across the AI tools | Already on the future list; cheap |
| Review-wait nudge as a copy-only message | Swarmia nudges | Fits: we flag PRs waiting over 24 h; keep it copy-only, never sent |
| 1:1 prep per person (their open items, blockers, wins) | Manager workflow, not a vendor feature I verified | Easy from existing data |
| Weekly view or trend (not only today vs Friday) | LinearB / Swarmia trends | Medium |
| Quick team pulse question | Swarmia developer-experience surveys | Out of scope for now |
| Real calendars and leave | Everyone | Needs real connections |

## Risks the research shows
- Big vendors can add a "daily recap" inside tools managers already use. Our edge has to be the cross-tool view and the explained ranking.
- Without real data and real users, this stays a design and logic demo. The PRD already says so.

## Sources
- Comparison of LinearB, Jellyfish, Swarmia: wetheflywheel.com/en/comparisons/linearb-vs-jellyfish-vs-swarmia
- Swarmia on LinearB: swarmia.com/alternative/linearb
- Jellyfish vs LinearB: pensero.ai/blog/jellyfish-vs-linearb and tempo.io/blog/linearb-vs-jellyfish
- Platform overlap, Sept 2026: gitdotme.com/blog-linearb-vs-jellyfish-vs-swarmia-vs-gitme
- Slack AI recaps: slack.com/help/articles/25076892548883-Guide-to-AI-features-in-Slack
- Cross-app search (Rovo, Glean): getunblocked.com/blog/search-slack-github-jira-one-query and glean.com/mcp/slack
- Market reports (not used for numbers): grandviewresearch.com, fortunebusinessinsights.com
