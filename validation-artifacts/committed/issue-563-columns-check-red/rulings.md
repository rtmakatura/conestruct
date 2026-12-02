# #563 rulings: the columns check was red on main

Issue: https://github.com/rtmakatura/conestruct/issues/563. Every ruling below is R145 self-ruled (fits existing rules; nothing on the park list).

## What main read (2026-12-02, `1c7c3274`)

Run as #557 ran it (walk.md there): the stub backend on :8000 (`scripts/verify-generate-cls-stub.py`, Overpass replayed from the two committed fixture folders plus a copy of #526's recorded backend fixture), this worktree's site on :3000 via #517's `walk-script/launch-site.cjs`, the gate token read raw from `.env.local` and never printed. Size 1198x930.

- The 100% run reproduced the two "WHAT open ... last buttons" lines (32.25 px, 14.75 px). It also stopped with **a third cause, not in the issue**: `ERRORS what: locator.click: Timeout 30000ms exceeded.` The What phase clicks the recorded work dates 2026-11-16 and 2026-11-20 in the date picker. The picker opens on today's month (`DateRangePicker.tsx:58`, `today()`), and since 2026-12-01 November isn't on screen. So on main the check was red for one more reason, and every Work dates state after the picker went unread.
- With that fixed (S1), a What-only run (`ONLY=what`) read the issue's other lines exactly: at 200% text, 15 What states with "measured content 19.5 px" (`cell-lane-width` / `cell-carriageway`) and "what work-dates row FAIL | 10 states, height diff 70 px" (no-dates 211, no-times 176, fits 141, outside 211, ... no-data 211). At 100% text every What line passed and the Work dates row read 106 px in all ten states.

## S1. The check reaches a recorded date in another month (finding, folded in)

The What phase keeps its recorded dates (Mon Nov 16 to Fri Nov 20 2026: their weekdays drive the hours states and the stubbed answers), and before each click it steps the picker with its own "Previous month" / "Next month" buttons until the date's cell is shown (at most 24 steps). Folded in under R154: it's in the file this branch changes, needs no ruling or source, and is under 20 lines. Without it the check can't end in `RESULT PASS` on main, which is the issue's last action.

## S2. "Last buttons" is not read for the What section's grids (#520)

#520 (Ryan, 2026-11-11): "The columns check has to measure where each column's content actually ends, not the grid boxes." The What phase (`readWhat`) does that for these grids and reads 0 px at 100% text. The generic reader (`readRows`) compared each column's last button instead, and a cell's last button is not always its last content: Work dates' date button sits above its two-line result line, so it ends 32.25 px above Speed reduction's segmented control while the content ends together. So the reader's rule was wrong for these cells, not the layout. `readRows` now skips the last-button reading for any `.w-grid` / `.w-cols` inside `[data-testid=band-what]`. Their boxes' bottoms are still read and still must be 0 px. The line says "last buttons not read, content ends read by the what phase (#520)". The Downloads cards and every other layout keep the last-button reading.

## S3. Carriageway at 200% text: the layout is fixed, not recorded

The crop (`1198x930@text200-what-dates-none`) shows the cause of the 19.5 px. At 200% text the pressed option "One-way" wraps to two lines and spills 19.5 px out of the segmented control's frame, while "Divided" stays one line inside it. `.workbench .a-seg` had `height: 44px` (R107/R138). That's a defect at 200% text (an option drawn outside its control), not a measuring artifact, so it's fixed: `min-height: 44px` in place of `height: 44px`. The grid's one auto row stretches to fill the 44 px, so at 100% text (one line per option) every segmented control is 44 px as before. At 200% the frame grows with the wrapped label and the options stretch with it. R138's pin in `tap-targets.test.ts` now asserts `min-height: 44px` and no bare `height:` (the old `/height:\s*44px/` would still have matched inside `min-height`, so it is tightened, not loosened). Red on the old CSS: the old block has no `min-height`.

## S4. The Work dates row at 200% text: a known limit, recorded in the script (as #490 C14)

#526 ruling 2 (Ryan, 2026-11-11): "The Work dates row never changes height." / "The Work dates cell holds the date button and one result line, with room reserved for two lines in every state. Write each state's text to fit in two lines at 390." The reserve is `min-height: calc(2 * 1.4em)` (`globals.css`, `.workbench .w-result`), so it follows text zoom. But the ruled words were written to fit two lines at 100% text, and at 200% the longer ones take three or four lines in the same width, so the row grows (141 to 211 px). Holding it would mean reserving more than two lines, and #526's S20 was withdrawn for exactly that ("That reversed ruling 2"). It would also mean rewriting ruled verbatim lines. So the layout stays, and the check records it: off 100% text the ten readings must still all be there (a missing one fails), and the height difference prints as `KNOWN LIMIT (#563)` instead of a verdict. At 100% it is a verdict, as before. The header's `ZOOMS` note names it. **Flagged for Ryan:** this records, and doesn't reverse, ruling 2 at 200% text. If you want the row held at 200%, that needs a ruling on the reserve or the line's words.

**Ruled (Ryan, 2026-12-02, recorded in #564's session):** at 200% text the Work dates row may grow; that's accepted. The `KNOWN LIMIT (#563)` line stays as a known limit, and the question is closed. #526 ruling 2 holds at 100% text.

## The final run (this branch's code)

The check with its defaults (1024x768, 1198x930, 1440x900; text 100% and 200%; every phase), one process per size against the same servers: **`RESULT PASS` at all three sizes, each 130 PASS lines, 0 FAIL, 0 ERRORS.** The measured row's "content" reads 0 px at 200% (S3). The two `KNOWN LIMIT (#563)` lines per size are the Work dates row at 200% (S4), 70 px at each size. Files:

- `columns-check-main-1198.txt`: main, unchanged script, 1198 (the two "last buttons" FAIL lines and the What phase's click timeout).
- `columns-check-main-what-1198.txt`: main's site with S1 and S2 in the script, `ONLY=what`, 1198 (the 200% lines the issue lists).
- `columns-check-final.txt`: the final run, per size: the counts, the known-limit lines and the script's "Layouts checked" block.
- `crops/before-…` and `crops/after-1198x930@text200-what-dates-none.png`: the measured row at 200% text, before and after S3.

The full logs and every crop are in `validation-artifacts-extra/issue-563/` (untracked, main checkout).

## Seen, not changed

- At 200% text the Carriageway label ("Carriageway") runs to the edge of its segmented control (both crops). The columns check doesn't measure it, and this diff doesn't change it. Filed: https://github.com/rtmakatura/conestruct/issues/571
