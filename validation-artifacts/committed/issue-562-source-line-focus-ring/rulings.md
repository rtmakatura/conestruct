# #562 rulings: a source line's focus ring crosses the label above it

Governing: #557 g (Ryan, 2026-11-24): "The three "Default" links in About the
work reach 44 px wide by padding only, with nothing else moving." Its 2 px was
CHOSEN, not ruled. #534 / `.undo-link` (ring inside the hit area,
`outline-offset: -2px`).

## S1 (R145 self-ruled): the ring goes inside the button

The issue named two options.

- **Space between the label and the source line (rejected).** Every What
  section row gets taller, which needs the columns check and Ryan's eye, for a
  focus-only defect.
- **An inset ring, `outline-offset: -2px` (chosen).** The ring occupies the
  button's own outer 2 px. The button starts at the label's bottom edge, so the
  ring's top edge is now at the label's bottom, not 4 px inside it. No box moves.

## S2 (R145 self-ruled): every source line gets 4 px each side, taken back by the margin

An inset ring with no side padding would cover the first 2 px of the glyph or
word. CHOSEN (non-safety, layout only): `padding: 0 4px; margin: 0 -4px` on
every `.w-src`, so the ring has 2 px clear before the text on each side, and the
margin returns the 4 px so nothing moves. This replaces the Default-only
`padding: 0 2px; margin: 0 -2px` rule: Default's word (42.45 px) now reaches
50.45 px by padding only, with nothing else moving, so #557 g still holds.
