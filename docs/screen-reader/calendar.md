<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Calendar: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## A month with entries

1. document
1. button, Previous month
1. March 2026
1. button, Next month
1. grid, March 2026
1. rowgroup
1. row, Mo Tu We Th Fr Sa Su
1. columnheader, Mo
1. columnheader, Tu
1. columnheader, We
1. columnheader, Th
1. columnheader, Fr
1. columnheader, Sa
1. columnheader, Su
1. end of row, Mo Tu We Th Fr Sa Su
1. end of rowgroup
1. rowgroup
1. row, 1
1. gridcell
1. gridcell
1. gridcell
1. gridcell
1. gridcell
1. gridcell
1. gridcell, 1
1. button, 1 March 2026
1. end of gridcell, 1
1. end of row, 1
1. row, 2 3 4 5 6 7 8
1. gridcell, 2
1. button, 2 March 2026, has entries
1. end of gridcell, 2
1. gridcell, 3
1. button, 3 March 2026
1. end of gridcell, 3
1. gridcell, 4
1. button, 4 March 2026
1. end of gridcell, 4
1. gridcell, 5
1. button, 5 March 2026
1. end of gridcell, 5
1. gridcell, 6
1. button, 6 March 2026
1. end of gridcell, 6
1. gridcell, 7
1. button, 7 March 2026
1. end of gridcell, 7
1. gridcell, 8
1. button, 8 March 2026
1. end of gridcell, 8
1. end of row, 2 3 4 5 6 7 8
1. row, 9 10 11 12 13 14 15
1. gridcell, 9
1. button, 9 March 2026, has entries
1. end of gridcell, 9
1. gridcell, 10
1. button, 10 March 2026
1. end of gridcell, 10
1. gridcell, 11
1. button, 11 March 2026
1. end of gridcell, 11
1. gridcell, 12, selected
1. button, 12 March 2026, has entries, pressed
1. end of gridcell, 12, selected
1. gridcell, 13
1. button, 13 March 2026, current date
1. end of gridcell, 13
1. gridcell, 14
1. button, 14 March 2026
1. end of gridcell, 14
1. gridcell, 15
1. button, 15 March 2026
1. end of gridcell, 15
1. end of row, 9 10 11 12 13 14 15
1. row, 16 17 18 19 20 21 22
1. gridcell, 16
1. button, 16 March 2026
1. end of gridcell, 16
1. gridcell, 17
1. button, 17 March 2026
1. end of gridcell, 17
1. gridcell, 18
1. button, 18 March 2026
1. end of gridcell, 18
1. gridcell, 19
1. button, 19 March 2026
1. end of gridcell, 19
1. gridcell, 20
1. button, 20 March 2026
1. end of gridcell, 20
1. gridcell, 21
1. button, 21 March 2026
1. end of gridcell, 21
1. gridcell, 22
1. button, 22 March 2026
1. end of gridcell, 22
1. end of row, 16 17 18 19 20 21 22
1. row, 23 24 25 26 27 28 29
1. gridcell, 23
1. button, 23 March 2026
1. end of gridcell, 23
1. gridcell, 24
1. button, 24 March 2026
1. end of gridcell, 24
1. gridcell, 25
1. button, 25 March 2026
1. end of gridcell, 25
1. gridcell, 26
1. button, 26 March 2026
1. end of gridcell, 26
1. gridcell, 27
1. button, 27 March 2026
1. end of gridcell, 27
1. gridcell, 28
1. button, 28 March 2026, disabled
1. end of gridcell, 28
1. gridcell, 29
1. button, 29 March 2026
1. end of gridcell, 29
1. end of row, 23 24 25 26 27 28 29
1. row, 30 31
1. gridcell, 30
1. button, 30 March 2026
1. end of gridcell, 30
1. gridcell, 31
1. button, 31 March 2026
1. end of gridcell, 31
1. gridcell
1. gridcell
1. gridcell
1. gridcell
1. gridcell
1. end of row, 30 31
1. end of rowgroup
1. end of grid, March 2026
1. end of document

## Limited to one month, Sunday first

1. document
1. button, Previous month, disabled
1. April 2026
1. button, Next month, disabled
1. grid, April 2026
1. rowgroup
1. row, Su Mo Tu We Th Fr Sa
1. columnheader, Su
1. columnheader, Mo
1. columnheader, Tu
1. columnheader, We
1. columnheader, Th
1. columnheader, Fr
1. columnheader, Sa
1. end of row, Su Mo Tu We Th Fr Sa
1. end of rowgroup
1. rowgroup
1. row, 1 2 3 4
1. gridcell
1. gridcell
1. gridcell
1. gridcell, 1
1. button, 1 April 2026
1. end of gridcell, 1
1. gridcell, 2
1. button, 2 April 2026
1. end of gridcell, 2
1. gridcell, 3
1. button, 3 April 2026, current date
1. end of gridcell, 3
1. gridcell, 4
1. button, 4 April 2026
1. end of gridcell, 4
1. end of row, 1 2 3 4
1. row, 5 6 7 8 9 10 11
1. gridcell, 5
1. button, 5 April 2026
1. end of gridcell, 5
1. gridcell, 6
1. button, 6 April 2026
1. end of gridcell, 6
1. gridcell, 7
1. button, 7 April 2026
1. end of gridcell, 7
1. gridcell, 8
1. button, 8 April 2026
1. end of gridcell, 8
1. gridcell, 9
1. button, 9 April 2026
1. end of gridcell, 9
1. gridcell, 10
1. button, 10 April 2026
1. end of gridcell, 10
1. gridcell, 11
1. button, 11 April 2026
1. end of gridcell, 11
1. end of row, 5 6 7 8 9 10 11
1. row, 12 13 14 15 16 17 18
1. gridcell, 12
1. button, 12 April 2026
1. end of gridcell, 12
1. gridcell, 13
1. button, 13 April 2026
1. end of gridcell, 13
1. gridcell, 14
1. button, 14 April 2026
1. end of gridcell, 14
1. gridcell, 15
1. button, 15 April 2026
1. end of gridcell, 15
1. gridcell, 16
1. button, 16 April 2026
1. end of gridcell, 16
1. gridcell, 17
1. button, 17 April 2026
1. end of gridcell, 17
1. gridcell, 18
1. button, 18 April 2026
1. end of gridcell, 18
1. end of row, 12 13 14 15 16 17 18
1. row, 19 20 21 22 23 24 25
1. gridcell, 19
1. button, 19 April 2026
1. end of gridcell, 19
1. gridcell, 20
1. button, 20 April 2026
1. end of gridcell, 20
1. gridcell, 21
1. button, 21 April 2026
1. end of gridcell, 21
1. gridcell, 22
1. button, 22 April 2026
1. end of gridcell, 22
1. gridcell, 23
1. button, 23 April 2026
1. end of gridcell, 23
1. gridcell, 24
1. button, 24 April 2026
1. end of gridcell, 24
1. gridcell, 25
1. button, 25 April 2026
1. end of gridcell, 25
1. end of row, 19 20 21 22 23 24 25
1. row, 26 27 28 29 30
1. gridcell, 26
1. button, 26 April 2026
1. end of gridcell, 26
1. gridcell, 27
1. button, 27 April 2026
1. end of gridcell, 27
1. gridcell, 28
1. button, 28 April 2026
1. end of gridcell, 28
1. gridcell, 29
1. button, 29 April 2026
1. end of gridcell, 29
1. gridcell, 30
1. button, 30 April 2026
1. end of gridcell, 30
1. gridcell
1. gridcell
1. end of row, 26 27 28 29 30
1. end of rowgroup
1. end of grid, April 2026
1. end of document
