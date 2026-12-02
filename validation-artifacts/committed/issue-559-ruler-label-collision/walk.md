# #559 walk

`script/walk.mjs`, local dev server of the issue worktree (`npx next dev -p 3559`),
headless, read-only. 1550 E Colfax Ave (arterial), Shoulder, Mon Dec 7 to Fri Dec 11
2026, 9 am to 3 pm. Lakewood is picked in the list and `jurisdiction_key` is rewritten
to "loveland" in outgoing requests (Loveland isn't reachable in the app, see
rulings.md). The dialog reads "Loveland's work hours" with the source line
"LCUASS Ch.6 6.1.B.2". The view is "A weekday".

Same-line gaps between label boxes (negative = overlap):

| Pair | before 1440 | before 390 | after 1440 | after 390 |
|---|---|---|---|---|
| 7 am / 8:30 am | 16.48 px | 3.85 px | 16.48 px | 3.85 px |
| 8:30 am / 4:30 pm | 89.52 px | 22.19 px | 89.52 px | 22.19 px |
| 4:30 pm / 5:30 pm | **-4.76 px** | **-13.19 px** | 5:30 pm on line 2 | 5:30 pm on line 2 |
| Label block height | 18 px | 18 px | 36 px | 36 px |

Every label is inside the dialog body at both widths, with no sideways scroll,
before and after. Measures: `measures-before.json`, `measures-after.json`.
Crops: `crops/559-{before,after}-loveland-day-{1440,390}.png`.

The before overlaps match the issue's computed ones (about 4 px at 1440, about
13 px at 390).
