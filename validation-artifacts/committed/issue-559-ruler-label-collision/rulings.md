# #559 rulings: the weekday ruler's labels when two can't share a line

Governing: #526 ruling 4 (the labels are the only place the window's start and
end times are written on the ruler); #555 S11 (CHOSEN `NEAR = 4`: a start label
less than 4 hours after the window before it is set from its start).

## S1 (R145 self-ruled): a label that would overlap the one before it drops to a second line

The issue named three options. Measured and estimated at 390 for Loveland's shape
(allowed to 7 am, 8:30 am to 4:30 pm, 5:30 pm on):

- **Right-align the earlier end label as well (rejected).** "4:30 pm" set to end
  at its hour spans about 93.5 to 143.8 px. "8:30 am", set from its start by
  S11, ends at about 96.2 px, so the two overlap by about 2.7 px. Fixing one
  collision makes another.
- **Drop the short gap's end label and write the ban as the gap (rejected).** That
  takes a window's end time off the ruler, which breaks #526 ruling 4.
- **A second label line (chosen).** Every label keeps its hour and its S11
  alignment. A label that would overlap the label before it on the first line
  sits on a second line, under the first and over the track. The label block
  grows from 18 to 36 px only when a record needs it. This holds for any single
  gap over zero, the one-hour gap at 390 included. A line-2 label is checked
  only against line 1, so two short gaps in a row could still meet on line 2.
  No record on file has that shape (independent reviewer, note a).

The line is decided in `capLines` (`WorkHoursDialog.tsx`) from estimated widths,
not measured in the browser. That keeps it a pure function of the record, the
same at every width, and SSR-safe. CHOSEN (non-safety, layout only): widths at
390, the narrowest ruler (292 px track, 12.17 px an hour), 7.5 px a character
(measured 7.2: "3:30 pm" 50.3 px, "7 am" 28.8 px, #555 `measures-labels.json`),
2 px clear. Over-estimating the width means a borderline pair drops rather than
touches.

Check against every record on file (`data/jurisdictions/*.json`): only Loveland's
"5:30 pm" moves. Lakewood's closest pair (3:30 pm | 6 pm, 5.27 px measured) is
estimated at 4.2 px, and Loveland's 7 am | 8:30 am (3.85 px measured) at 3.3 px.
Both stay on the first line. Centennial (17.44 px), Denver and the rest are
wider.

## Finding: Loveland can't be reached in the app

`tests/test_jurisdiction_reachability.py` lists `loveland` in `KNOWN_UNREACHABLE`
(#205): no pin resolves to it and the jurisdiction list doesn't offer it. The
issue's "pin a Loveland address" walk can't be done. The walk instead picks
Lakewood and rewrites `jurisdiction_key` from "lakewood" to "loveland" in the
page's outgoing requests, so the dialog shows the backend's own answer for
Loveland's record (`walk.md`). Users can't see this collision today. The fix
makes it safe for the day #205 wires Loveland, and for any later record with a
gap that short.
