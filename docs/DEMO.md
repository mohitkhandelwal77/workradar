# WorkRadar: 3-minute demo script

**Before you start (30 seconds):** open https://workradar-mohitkhandelwal.vercel.app in Chrome, full screen. Open **Activity**, scroll down and tap **Reset my changes** (then confirm). Go back to the Dashboard and wait until the banner says **AI-written**. Have a phone-width window ready (or use the browser's device view, 390 wide).

**One idea to say first:** "WorkRadar tells an engineering manager, in two minutes, who is stuck and what needs them, without opening Slack, Jira, GitHub and email one by one. The data is pretend on purpose, so the story is repeatable."

| Time | You do | You say |
|---|---|---|
| 0:00 | Dashboard | "It is Monday 9 am, the UPI AutoPay launch is on Thursday. The headline already tells me: payments is at risk, an alert has no owner and three people are stuck." |
| 0:25 | Point at the summary banner. Tap **Regenerate** once. | "This summary is written by a real AI (Gemini), but only the words. Every line names the items it came from, and the app checks they are real. If the AI fails, it shows a ready-made summary." |
| 0:55 | Point at the 4 tiles, tap **Who is blocked**. | "Each number opens exactly the items it counts. Red dots are the 3 stuck people, compared with Friday." |
| 1:15 | **All work**, open the first item, then **JI-231** | "The order comes from fixed rules, not the AI. Every item says why in words: for example Blocked 2 days, Nikhil is on leave. The AI never decides the order." |
| 1:40 | On JI-231 tap **Assign**. Read the yellow Heads up note. Tap **Assign JI-232 instead**, pick **Arjun**. | "Kavya is stuck because she waits for Nikhil's change, and he is on leave. Giving Kavya's ticket to someone else would not help, so the app warns me and points to the real blocker. I give Nikhil's change to Arjun." |
| 2:00 | Show the toast, then the item: **WAITING**, restarts Tue. Go to **Dashboard**: 2 blocked, risk Medium. | "Kavya is no longer stuck. She restarts Tuesday when Arjun finishes. Blocked went from 3 to 2 and launch risk dropped. I did every step myself; the app never messages anyone." |
| 2:20 | **Activity**, tap **Undo** | "Everything I do is written here, and every step can be undone." |
| 2:30 | Dashboard, tap **Nikhil is back on Wednesday** (What if), then **Today as it is** | "What-if cards show the effect of a change before I make it. Nothing is assigned or sent." |
| 2:45 | Show the phone view | "It works on a phone too." |
| 2:55 | Close | "Rules decide the order, the AI only writes the summary, the manager acts. Built by Mohit Khandelwal with Claude Code. Code and write-up are on GitHub." |

## If something goes wrong
- **Banner says "Ready-made", not "AI-written":** say "the AI was busy, so the app used its safe backup; that is by design", then carry on. Tap Regenerate later.
- **Numbers look different from the script:** you did not reset. Go to Activity, **Reset my changes**.
- **Short on time (90 seconds):** do only the headline, the summary banner, and the Assign-the-blocker step with Undo.

## Questions you may get
- **Why mock data?** It tells one clear story and keeps tests and demos repeatable. Real connections are listed in `docs/FUTURE_IMPROVEMENTS.md`.
- **Why not let the AI rank?** Managers trust a ranking they can read. Fixed rules give a reason on every item.
- **What is real?** The AI summary (live Gemini) and the saved actions (in this browser). Everything else is pretend data.
