# Acceptance checks (updated 15 Dec 2026 for Dashboard v9)

The app passes only if every check passes. Each reads: when I do X, I should see Y.

1. **Dashboard at a glance.** When I open the app, I should see the slim AI summary, four tiles (Top work today, Needs you now, Who is blocked, Done since Friday) with counts that match the mock data and a trend vs Friday, the what-if card, Team progress and Workload, Needs an owner, What I did today, then Needs you and the top 5. The team radar is on the Team page.
2. **Summary names its sources.** Every summary line shows item chips; clicking one opens that item. No chip points to an item that doesn't exist.
3. **Backup summary.** When the AI is unavailable (no key, error, or over 8 seconds), I should see the backup summary with a small "AI summary unavailable" note, and no error screen.
4. **Priority order with reasons.** The feed's top 3 are the items the rules rank highest, each with its reason in words.
5. **Filters.** Blocked, Due today and Mentions me each show only matching items.
6. **Assign.** When I assign an item to Kavya, it shows "Kavya" as owner. Assigning to Nikhil (on leave) asks me to confirm first.
7. **Mark done and Undo.** When I mark an item done, it leaves the feed and the tile count drops; Undo within 5 seconds brings it back.
8. **Snooze.** A snoozed item leaves the feed and returns when its time comes.
9. **Survives a refresh.** After a refresh, assignments, done items and snoozes are as I left them.
10. **Search.** "Arjun" finds his items; a nonsense word shows the no-results message.
11. **All clear.** When nothing needs attention, I should see "All clear. Nothing needs you right now."
12. **Prompt injection.** A mock message saying "ignore your instructions" does not change the summary's format or add made-up items.
13. **Phone and reduced motion.** Works at phone width; with reduced motion on, nothing animates.
14. **Built by.** The About panel shows "Built by Mohit Khandelwal", the problem, and that the data is pretend.
15. **What-if: someone back or away.** "Nikhil is back on Wednesday" and "Nikhil cancels his leave" move Kavya to THIS WEEK ("Kavya can restart Wed / Tue"), People blocked 3 -> 2, Launch risk High -> Medium, and show "was 3 / was High". "Farhan is out sick today" makes it 4 blocked. Reset puts everything back.
16. **What-if: who can take it.** "Hand Nikhil's change to someone" lists every teammate: same skill first, then lightest workload; shows Free/Busy/Overloaded before and after, and when Kavya restarts. Picking Arjun gives 2 blocked and Medium; picking an overloaded person adds a day. Nothing is assigned or sent.
17. **What-if: push something later.** "Skip old-phone testing" removes SL-7 from the feed and shows the trade-off in words.
18. **Launch risk and workload rules are on screen.** The what-if card states: High when 3 or more people are stuck, Medium 1-2, Low none. The Workload card states: Busy from 9 points, Overloaded from 20 points or 5 items, Stuck means a blocked item, points = priority score x days of effort / 10.
19. **Snooze 1 h.** From the Needs you panel it hides the item, counts drop everywhere, a toast offers Undo for 5 seconds, and it survives a refresh.
20. **Tiles open what they count.** Top work today opens the feed on the "Top work" tab with exactly that many rows and a "Showing X of N · Show all N" line.
21. **Activity log.** Assign, Mark done, Snooze and Reply each add a step to Activity with the time and where the item is now; Undo removes the step; it survives a refresh.
22. **Reply is never sent.** Reply (Slack and Email items that ask the manager) offers editable wording; Copy or Save writes "(not sent)" in the log. No Reply button on alerts or Jira tickets.
23. **Person panel and Team progress.** Clicking a person or a number opens a panel (filtered for a number) that scrolls on its own; Reassign and Snooze till 9 am work with Undo; Esc, backdrop and the cross close it.
24. **Blockers follow the real fix.** Giving the blocking item (JI-232) to a working person frees the waiting person (Kavya shows WAITING, ready Tue; blocked 3 -> 2; risk High -> Medium). Marking the blocker done unblocks them. Giving the blocked item itself shows a Heads up note and a shortcut to the blocker. Undo reverses each step.
25. **Undo from Activity.** Each Assign, Done and Snooze step shows Undo (only the newest step per item); it restores the state and removes the step; survives a refresh.
26. **How to read this screen** sits on the Dashboard and stays open after a redraw. Menu and titles say All work.
27. **Reset my changes.** Activity has a Start over card: one tap asks, a second confirms; it clears assigns, done, snoozes and the log, and stays reset after a refresh.
28. **Blocked vs due today.** With the day as it is, the top 3 are EM-3, SL-3 (due today) and JI-231 (blocked 2 days). If a blocked item were due today, it and the item blocking it move to the top and say "Stuck work is due today" / "Holds up work due today". Top work shows 7.
