<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Calendar: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## A month with entries

1. document
1. button, Previous month
1. button, Next month
1. table, March 2026
1. caption, March 2026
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
1. cell
1. cell
1. cell
1. cell
1. cell
1. cell
1. cell, 1
1. button, 1 March 2026
1. end of cell, 1
1. end of row, 1
1. row, 2 3 4 5 6 7 8
1. cell, 2
1. button, 2 March 2026, has entries
1. end of cell, 2
1. cell, 3
1. button, 3 March 2026
1. end of cell, 3
1. cell, 4
1. button, 4 March 2026
1. end of cell, 4
1. cell, 5
1. button, 5 March 2026
1. end of cell, 5
1. cell, 6
1. button, 6 March 2026
1. end of cell, 6
1. cell, 7
1. button, 7 March 2026
1. end of cell, 7
1. cell, 8
1. button, 8 March 2026
1. end of cell, 8
1. end of row, 2 3 4 5 6 7 8
1. row, 9 10 11 12 13 14 15
1. cell, 9
1. button, 9 March 2026, has entries
1. end of cell, 9
1. cell, 10
1. button, 10 March 2026
1. end of cell, 10
1. cell, 11
1. button, 11 March 2026
1. end of cell, 11
1. cell, 12
1. button, 12 March 2026, has entries, pressed
1. end of cell, 12
1. cell, 13
1. button, 13 March 2026, current date
1. end of cell, 13
1. cell, 14
1. button, 14 March 2026
1. end of cell, 14
1. cell, 15
1. button, 15 March 2026
1. end of cell, 15
1. end of row, 9 10 11 12 13 14 15
1. row, 16 17 18 19 20 21 22
1. cell, 16
1. button, 16 March 2026
1. end of cell, 16
1. cell, 17
1. button, 17 March 2026
1. end of cell, 17
1. cell, 18
1. button, 18 March 2026
1. end of cell, 18
1. cell, 19
1. button, 19 March 2026
1. end of cell, 19
1. cell, 20
1. button, 20 March 2026
1. end of cell, 20
1. cell, 21
1. button, 21 March 2026
1. end of cell, 21
1. cell, 22
1. button, 22 March 2026
1. end of cell, 22
1. end of row, 16 17 18 19 20 21 22
1. row, 23 24 25 26 27 28 29
1. cell, 23
1. button, 23 March 2026
1. end of cell, 23
1. cell, 24
1. button, 24 March 2026
1. end of cell, 24
1. cell, 25
1. button, 25 March 2026
1. end of cell, 25
1. cell, 26
1. button, 26 March 2026
1. end of cell, 26
1. cell, 27
1. button, 27 March 2026
1. end of cell, 27
1. cell, 28
1. button, 28 March 2026, disabled
1. end of cell, 28
1. cell, 29
1. button, 29 March 2026
1. end of cell, 29
1. end of row, 23 24 25 26 27 28 29
1. row, 30 31
1. cell, 30
1. button, 30 March 2026
1. end of cell, 30
1. cell, 31
1. button, 31 March 2026
1. end of cell, 31
1. cell
1. cell
1. cell
1. cell
1. cell
1. end of row, 30 31
1. end of rowgroup
1. end of table, March 2026
1. end of document

## Limited to one month, Sunday first

1. document
1. button, Previous month, disabled
1. button, Next month, disabled
1. table, April 2026
1. caption, April 2026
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
1. cell
1. cell
1. cell
1. cell, 1
1. button, 1 April 2026
1. end of cell, 1
1. cell, 2
1. button, 2 April 2026
1. end of cell, 2
1. cell, 3
1. button, 3 April 2026, current date
1. end of cell, 3
1. cell, 4
1. button, 4 April 2026
1. end of cell, 4
1. end of row, 1 2 3 4
1. row, 5 6 7 8 9 10 11
1. cell, 5
1. button, 5 April 2026
1. end of cell, 5
1. cell, 6
1. button, 6 April 2026
1. end of cell, 6
1. cell, 7
1. button, 7 April 2026
1. end of cell, 7
1. cell, 8
1. button, 8 April 2026
1. end of cell, 8
1. cell, 9
1. button, 9 April 2026
1. end of cell, 9
1. cell, 10
1. button, 10 April 2026
1. end of cell, 10
1. cell, 11
1. button, 11 April 2026
1. end of cell, 11
1. end of row, 5 6 7 8 9 10 11
1. row, 12 13 14 15 16 17 18
1. cell, 12
1. button, 12 April 2026
1. end of cell, 12
1. cell, 13
1. button, 13 April 2026
1. end of cell, 13
1. cell, 14
1. button, 14 April 2026
1. end of cell, 14
1. cell, 15
1. button, 15 April 2026
1. end of cell, 15
1. cell, 16
1. button, 16 April 2026
1. end of cell, 16
1. cell, 17
1. button, 17 April 2026
1. end of cell, 17
1. cell, 18
1. button, 18 April 2026
1. end of cell, 18
1. end of row, 12 13 14 15 16 17 18
1. row, 19 20 21 22 23 24 25
1. cell, 19
1. button, 19 April 2026
1. end of cell, 19
1. cell, 20
1. button, 20 April 2026
1. end of cell, 20
1. cell, 21
1. button, 21 April 2026
1. end of cell, 21
1. cell, 22
1. button, 22 April 2026
1. end of cell, 22
1. cell, 23
1. button, 23 April 2026
1. end of cell, 23
1. cell, 24
1. button, 24 April 2026
1. end of cell, 24
1. cell, 25
1. button, 25 April 2026
1. end of cell, 25
1. end of row, 19 20 21 22 23 24 25
1. row, 26 27 28 29 30
1. cell, 26
1. button, 26 April 2026
1. end of cell, 26
1. cell, 27
1. button, 27 April 2026
1. end of cell, 27
1. cell, 28
1. button, 28 April 2026
1. end of cell, 28
1. cell, 29
1. button, 29 April 2026
1. end of cell, 29
1. cell, 30
1. button, 30 April 2026
1. end of cell, 30
1. cell
1. cell
1. end of row, 26 27 28 29 30
1. end of rowgroup
1. end of table, April 2026
1. end of document
