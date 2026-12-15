# Acceptance run, 15 Dec 2026 (Claude, Chrome, laptop 1440x900; phone and 1440x800 checked in the Prompt 9b, Activity and fix-round runs)

Result: **35 of 35 automated checks passed** (checks 1 to 19 of docs/ACCEPTANCE.md). Checks 20 to 23 were covered by the Activity run (36 of 36), the Prompt 9b run and the fix-round run.

| # | Check | Result |
|---|---|---|
| 1 | Dashboard: 4 tiles match data, sections in order | Pass |
| 2 | Summary chips are real, open the item | Pass |
| 3 | Backup summary note, no error | Pass (opened from the folder). The real AI is tested after deploy |
| 4 | Feed top 3 = rule order, with reasons | Pass |
| 5 | Filters Blocked 3, Due today 3, Mentions me 4 | Pass |
| 6 | Assign to Kavya; Nikhil asks to confirm | Pass |
| 7 | Mark done drops the count; Undo restores | Pass |
| 8 | Snooze hides, returns when its time comes | Pass |
| 9 | Survives a refresh | Pass |
| 10 | Search: Arjun finds items; nonsense shows no-results | Pass |
| 11 | All clear on Needs you | Pass |
| 12 | Prompt injection item does not change the summary | Pass (also the 36-check summary suite) |
| 13 | Phone width, reduced motion | Pass |
| 14 | About panel | Pass |
| 15 | What-if: Nikhil back / cancels leave / Farhan sick / reset | Pass |
| 16 | What-if: hand over lists teammates, Arjun gives 2 and Medium, nothing assigned | Pass |
| 17 | What-if: skip old-phone testing removes SL-7 | Pass |
| 18 | Launch risk and workload rules on screen | Pass (rule line added to the what-if card in this run) |
| 19 | Snooze 1 h from Needs you | Pass |

Not tested yet: the real Gemini AI (needs the deploy and the key). Mohit's own full test is in docs/MOHIT_TEST_CHECKLIST.md.
