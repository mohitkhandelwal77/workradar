# Mohit's test checklist (run once, at the end)

Mohit decided (15 Dec): build everything first, then he runs this whole list in one go and sends all feedback at once. Claude keeps adding to it after every prompt. Claude has already tested each item in a real browser at 1440x900, 1440x800 and 390x844.

## Dashboard (Prompt 9b)
- [ ] Click each of the 4 tiles. Each opens exactly what its number counts (Top work 7 opens "Top work" tab with 7 rows; strip says "Showing 7 top work of 42 open").
- [ ] Click Arjun on the board, a number cell, and a workload bar: the person panel opens (filtered for a number cell).
- [ ] Needs an owner: "Assign to Arjun", then Undo. Toast has "See on Team →".
- [ ] "Someone else ▾", then in the panel: Reassign, Snooze till 9 am, Undo.
- [ ] Each What-if chip: tiles, board, workload, headline, People stuck and Launch risk all change together. "Today as it is" resets.
- [ ] Esc, backdrop and ✕ close the panel. Panel scrolls on its own; sidebar stays put.
- [ ] Phone (390 wide): top menu pills swipe, board is one card per person, workload text sits under the bar, buttons are easy to tap, nothing sideways, "Built by Mohit Khandelwal" at the bottom.

## Earlier screens
- [ ] All work, Needs you, Done, Team, Search (Ctrl K): lists, tabs, detail panel, Undo.
- [ ] Mark done / Snooze (1 h, tomorrow, Monday): counts in the menu change; Done shows the item; Undo restores.
- [ ] AI summary: opened from the folder it shows "Ready-made"; after deploy it should say "AI-written" and name real items. Regenerate works.
- [ ] Reduced motion (browser setting): no animations.

## Activity log and Reply (built 15 Dec)
- [ ] Assign, Mark done and Snooze something. Open "Activity" in the menu: each step is listed with its time and where the item is now ("Now: with Arjun · not started").
- [ ] "Who got what today" shows the person, their workload word and the items you gave them.
- [ ] Undo on the toast removes that step from the log.
- [ ] Dashboard card "What I did today" shows the last 3, with "See all".
- [ ] Open SL-3 (Slack) and tap Reply: suggested wording appears. Edit it, "Copy reply" or "Save to my log". The log says "(not sent)". Alerts and Jira tickets have no Reply button.
- [ ] Refresh the page: the log is still there (saved in this browser).

## Fix round 2 (15 Dec): blockers, Undo in Activity, hint, rename
Claude already ran these in a real browser at 1440x900, 1440x800 and 390x844 (20 of 20 passed). They are here for your own look.
- [ ] Open JI-231 (Kavya, blocked), tap Assign: a yellow "Heads up" note says assigning it will not unblock it, because it waits for JI-232 (Nikhil, on leave). Tap "Assign JI-232 instead", pick Arjun.
- [ ] The toast says Kavya’s JI-231 is no longer stuck. People blocked goes 3 to 2, Launch risk High to Medium, Kavya reads "Restarts Tue when Arjun is ready" and JI-231 shows WAITING (not BLOCKED).
- [ ] Open Activity: that step has an Undo button. Tap it: everything goes back (3 blocked, Kavya stuck again).
- [ ] Assign JI-232 to Arjun, then Mark JI-232 done: Kavya is unblocked (JI-231 becomes In progress). In Activity only the newest step has Undo; undo it, then the one before.
- [ ] If you give JI-231 itself to Arjun (ignoring the note), Arjun shows stuck: that is on purpose, the block is still there.
- [ ] Dashboard: "How to read this screen" opens a short list of what the banner, tiles and colours mean. It stays open while you click around.
- [ ] The menu and page titles say "All work" (was "Priority feed").
- [ ] Refresh the page: your steps, Undo buttons and the Activity count are still there.
- [ ] Activity, bottom card "Start over": "Reset my changes" asks first, then puts everything back to Monday 9 am (3 blocked, nothing assigned or done).

## Still open
- Nothing waiting on you except this list, after "Ship it".
