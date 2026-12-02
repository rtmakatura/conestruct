# #560 rulings: three low findings from #555's review

Governing: #531 S24 (your hours on a day with no record draw as a hollow dashed
bar); #555 S6 (the midnight line: 1 px dashed `--ink-faint`, over the band and
under your hours); #559 S1 (R145 self-ruled; CHOSEN `CLEAR_PX = 2`); Rule 10
(the hollow bar must not read as checked).

## S1 (R145 self-ruled): the hollow bar takes the ground as its fill

The issue named two options.

- **Stop the midnight line at the hollow bar's edges (rejected).** In the week
  view the line crosses the whole column and the bar is 6 px wide in its middle,
  so the line would be drawn as two pieces, with that geometry worked out per
  day in both views. That's more code for the same picture.
- **Fill the hollow bar with the dialog's ground, `--da-ground` (chosen).** The
  line is drawn before the bar, so the bar now covers its 6 px of the line, and
  the line still runs to both sides of it. The fill is the ground, not ink, so
  the bar still reads as a dashed outline: not checked (Rule 10). A hollow bar
  never sits on an allowed band (no record and no street class both draw no
  band), so the fill hides only the line.

## S2 (R145 self-ruled): the minimum gap between ruler labels is 8 px

#559 S1 named the gap (`CLEAR_PX`, 2 px) and left Lakewood's 3:30 pm | 6 pm
(5.27 px measured at 390) and Loveland's 7 am | 8:30 am (3.85 px) on one line.
Both gaps are less than twice the space inside "3:30 pm", so each pair reads as
one run of text, which was this issue's finding.

CHOSEN (non-safety, layout only): `CLEAR_PX = 8`. The labels are 12.5 px
(`--fs-field-label`), and a word space there is about 0.28 em, about 3.5 px. The
gap between two labels must be wider than two of those spaces, 7 px, rounded up
to 8. The estimate stays #559's (7.5 px a character at 390), which reads about
1 px tighter than measured. A borderline pair still drops rather than touches.

This changes #559 S1's CHOSEN number, which was R145 self-ruled, not a ruling
from Ryan. Check against #559's survey of every record on file: Lakewood's
"6 pm" (estimated 4.2 px) and Loveland's "8:30 am" (3.3 px) move to the second
line, at every width, since the line is decided from the 390 estimate. Loveland's
"5:30 pm" stays on the second line, clear of "8:30 am" there. The next closest
pair is Lakewood's own 7 am | 9 am (9.93 px measured at 390, #555
`missions/ux-spacing-round/issue-555/measures-labels.json`; estimated 9.33 px,
1.33 px over the minimum), which stays on the first line, as do Denver's
3:30 pm | 8 pm (estimated 13.5 px), Centennial's (17.44 px measured) and the
rest. #559's survey left the 7 am | 9 am pair out. The independent reviewer
re-ran every record in `data/jurisdictions/*.json` through the backend's
`_allowed_spans` for each street class and both day kinds: only the two labels
above change line.

## S3 (R145 self-ruled): the three `placed()` gaps get mounted tests

In `WorkHoursDialog.test.tsx`, as the issue lists them: a span whose start equals
its end draws nothing; an allowed window of 8 pm to midnight on its own is
labelled "8 pm" and "midnight"; outside spans 10 pm to midnight and midnight to
2 am draw as one piece in a week column.
