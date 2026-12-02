# #564 walk: the small aerial's zoom, the states #557's walk left out

Run 2026-12-02 against a local dev server of this worktree (`next dev -p 3564` in `conestruct/site`), headless Chromium at DPR 1. It was read-only: nothing saved, nothing downloaded, no sign-in. The site's API routes called the deployed backend, as #557's walk did.

- Script: `script/walk-564.mjs`. It uses #555's helpers (`../missions/ux-spacing-round/issue-555/script/lib.mjs`: pin 1550 E Colfax Ave by search, and confirm with Shoulder and the first side), #557's frame reading (shots-557-tap.mjs), and the columns check's 200% text emulation.
- Output: `walk-output.txt` (the run's lines), `measures-564.json` (every box), and `crops/564-aerial-<state>[-text200]-<size>.png`. Committed crops: every 768 and 600 crop, plus the 1440 and 1198 crops at 200% that show a #572 overlap (tap and closed). The other 14 (1440, 1198 and 390 at 100%, 390 at 200%, and the 1440/1198 strip at 200%, which has no finding) moved to `validation-artifacts-extra/issue-564/crops/` in the main checkout (untracked).
- Sizes: 768x900 and 600x900 (one column over 480 px, the zoom row rule's range), plus 1440x900, 1198x930 and 390x844.
- States, each after one "Zoom in":
  - `noBar`: the kind question, which is the open card's strip.
  - `tap`: the tap question.
  - `closed`: the confirmed WHERE reopened with its "Change". The card is closed, there's no bar, and the zoom shows.
  - Each of the three is walked at 100% and at 200% text.
- Checks: every pair of controls and lines on the frame for overlap (whole px; touching edges don't count), each box inside the frame, and the zoom buttons at 44 px or more.

## Results

| State | 768 | 600 | 1440 | 1198 | 390 |
|---|---|---|---|---|---|
| noBar (strip, Reset hidden by rule in one column) | 0 | 0 | 0 | 0 | 0 |
| tap | 0 (row) | 0 (row) | 0 | 0 | 0 |
| closed | 0 (column) | 0 (column) | 0 | 0 | 0 |
| noBar 200% | Edit on map x Hide map | Edit on map x Hide map | 0 | 0 | 0 |
| tap 200% | 0 (row) | 0 (row) | bar x Edit on map | bar x Edit on map | #490 C14 (known) |
| closed 200% | 0 (column) | attribution x legend | Edit on map x legend | Edit on map x legend | 0 |

- No zoom button is under 44 px in any state. The collapsed row's "Change" measures 58.66x44 (109.31x44 at 200%) and 298x44 at 390.
- At 390 the legend reads "outside" the frame. That is by design: at 519 px and under it sits in the page's flow under the frame (`globals.css`, the key's breakpoint). It is not a finding.
- In the asked states (768 and 600: no bar with Reset showing, and the bar at 200%), the only overlap is closed 200% at 600. That one and the other 200% overlaps are filed as #572 (rulings.md S1).
## Item 4: the columns check's new 44 px reading

These runs used the stub stack (#517's `walk-script/servers.ps1` with the worktree path changed: the stub backend on :8000 with Overpass replayed, this worktree's site on :3000), with `GATE_BYPASS_TOKEN` read from `.env.local` into the environment and never printed. `SIZES=1198x930`, `ONLY=states,what`.
- `columns-check-1198.txt`, this branch: **RESULT PASS**. "WHERE 44 px (#564): … 48 readings (zoom shown in 48): 0 under 44 px". What section: "controls under 44 px in 0 readings" (42 readings). The only non-PASS line is the 200% Work dates row's `KNOWN LIMIT (#563)`.
- `columns-check-red-1198.txt`, the red proof (`ZOOMS=1`): two rules appended to `globals.css` for the run shrank `.a-aerial-zbtn` and the collapsed row's `.a-lk.wq-link` to 40 px, and were then removed (not committed). **RESULT FAIL**: "24 readings (zoom shown in 24): 24 under 44 px", and "controls under 44 px in 21 readings" in the What section, from the collapsed WHERE row's "Change".
- A first run without the gate token, against the deployed backend, only reached the coming-soon page (both phases timed out) and is not kept.

## Notes

- The first trial run at 768 had no `closed` state. Its `noBar` result is the same as this run's.
