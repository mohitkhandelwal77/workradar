# AI summary: automatic test results (14 Dec 2026)

Run in Chrome against the real `api/summary.js` and the real page, with a PRETEND Gemini (no real key was used). The live Gemini answers are judged by hand with `tests/eval-set.md` after deploy.

```
PASS folder: ready-made summary + note (5 lines)
PASS while loading: skeleton, "Writing…", Regenerate disabled
PASS AI answer shown with "AI-written" label
PASS chips are real items: EM-3, JI-231, JI-240, SL-3
PASS chip opens item EM-3
PASS returning to the Dashboard keeps the summary (no new call)
PASS Regenerate shows the skeleton again
PASS Regenerate changes the lines: "Variant 3: ALERT: Payment call…"
PASS instructions say item text is data; key sent only in a header
PASS AI is sent the top 12 items in rule order
PASS facts come from the rules: {"b":3,"r":"High"}
PASS AI asked for JSON only
PASS rest of the Dashboard still there
PASS badid (made-up item id): backup + note
PASS idintext (made-up id inside a sentence): backup + note
PASS badjson (not JSON): backup + note
PASS notshape (wrong shape): backup + note
PASS six (six lines): backup + note
PASS noids (a line with no item ids): backup + note
PASS html (markup in the text): backup + note
PASS upstream500 (Gemini error): backup + note
PASS nokey (key removed): backup + note
PASS AI returns nothing: backup shown, not a blank card
PASS slow AI: backup after 7.0 s (limit 8 s)
PASS chips on the backup open real items
PASS helper: garbage body -> 400
PASS helper: wrong shape -> 400
PASS helper: GET -> 405
PASS helper: oversized request refused or cut to 15 items (400)
PASS helper: caps 15 items, cuts text, strips line breaks
PASS helper: never echoes the key
PASS 1440x900: summary card fits, nothing wraps or scrolls sideways
PASS 1440x800: summary card fits, nothing wraps or scrolls sideways
PASS 390x844: summary card fits, nothing wraps or scrolls sideways
PASS 390x844 backup: no sideways scroll
PASS reduced motion: skeleton does not shimmer```

Result: 36 passed, 0 failed.
