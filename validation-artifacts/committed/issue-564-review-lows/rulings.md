# #564 rulings (the four low findings from #557's review)

## S1. Item 1, the walk: the asked states pass; the 200% text overlaps are filed as #572 (R145 self-ruled)

The walk (`walk.md`) measured the small aerial at 768x900 and 600x900, with 1440, 1198 and 390 for reference. The states #564 asked for:
- **No bar, Reset showing, in one column over 480 px.** This state exists only with the card closed, because the open card's 150 px strip hides the zoom (`globals.css`, `.wq-stack[data-card="open"]:not([data-tap]) .a-aerial-zoom { display: none }`). The walk reaches it by confirming WHERE and pressing the collapsed row's "Change". At 100% text, 768 and 600: 0 overlaps, the zoom a 44 px column. #557's S11 row rule doesn't touch this state, and doesn't need to.
- **The tap bar at 200% text, 768 and 600:** 0 overlaps, the zoom a row.

The walk also found four overlaps, all at 200% text: the strip's "Edit on map" against "Hide map" (768, 600); at 600 with the card closed, the attribution against the legend; and in two columns (1440, 1198), the tap bar against "Edit on map" and, with the card closed, "Edit on map" against the legend. The issue says "Fix any overlap found". These aren't fixed here, because each needs a choice of what gives at 200% (the frame's height, the controls' px `top`s, or the legend's layout), across several breakpoints. That is more than R154's fold-in size, and one design pass should settle them together. Filed as #572. 100% text is clear in every state walked.

## S2. Item 2: the comment above `.a-lk` says what the rule sizes now

`.a-lk` alone sizes the info toggles (FieldCell, InfoToggle): 32 px at 1440 and 44 px at 480 and under (rule 163). The collapsed rows' "Change" is `.a-lk` plus `.wq-link`, a 44 px box at every width since #557 d. The walk measured it at 58.66x44 (two columns and 768/600) and 298x44 (390). This is a comment-only change.

## S3. Item 3: `FactVerb` is `"Change"` only

Only "Change" is produced (`band-facts.ts`, the where and what facts). "MOVE", "SET" and "CHANGE ONE THING" were never produced by a fact line, so they are removed rather than rewritten. The move ledger's verbs are `MoveVerb` (`move-ledger.ts`), untouched. "CHANGE ONE THING" in comments and tests names the retired rule-190 flow and isn't this type. The change is type-only, so the emitted JS is unchanged.

## S4. Item 4: the columns check measures the 44 px boxes (R145 self-ruled: yes)

#517 ruling 8 (Ryan, 2026-11-11): "Add this section's states to the permanent checks: band and columns, 44 px, and axe." `scripts/verify-columns-end-together.mjs` is the repo's one permanent 44 px check, and it already walks both the aerial (every WHERE state) and the collapsed WHERE row (the What phase). So it now measures `.a-aerial-zbtn` and `.a-fact .a-lk` both ways. In every WHERE reading, any under 44 px makes that reading FAIL (`under 44` on its line, and a summary line). In every What reading, those outside the What band join its existing `under` list. A CSS change that keeps the rules' text but shrinks a box now fails the check. The source-text tests in `tap-targets.test.ts` stay as they are.

## Recorded for #563 (Ryan, 2026-12-02)

#563 S4 is ruled: at 200% text the Work dates row may grow. It stays a known limit, and the question is closed (recorded in `../issue-563-columns-check-red/rulings.md` S4).
