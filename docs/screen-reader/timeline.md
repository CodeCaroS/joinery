<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Timeline: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Said and shown

1. document
1. region, Said and shown
1. paragraph
1. Said
1. end of paragraph
1. list, Said
1. listitem, level 1, position 1, set size 3
1. button, 0:00 to 0:12: Hello and welcome
1. end of listitem, level 1, position 1, set size 3
1. listitem, level 1, position 2, set size 3
1. button, 0:12 to 0:30: Three tools for tables
1. end of listitem, level 1, position 2, set size 3
1. listitem, level 1, position 3, set size 3
1. button, 0:30 to 0:55: How to start
1. end of listitem, level 1, position 3, set size 3
1. end of list, Said
1. paragraph
1. Shown
1. end of paragraph
1. list, Shown
1. listitem, level 1, position 1, set size 3
1. button, 0:05 to 0:15: Price list
1. end of listitem, level 1, position 1, set size 3
1. listitem, level 1, position 2, set size 3
1. button, 0:10 to 0:20: Only today
1. end of listitem, level 1, position 2, set size 3
1. listitem, level 1, position 3, set size 3
1. button, 0:41 to 0:42: Link in bio
1. end of listitem, level 1, position 3, set size 3
1. end of list, Shown
1. end of region, Said and shown
1. end of document

## One lane, an hour long

1. document
1. region, Chapters
1. paragraph
1. Chapters
1. end of paragraph
1. list, Chapters
1. listitem, level 1, position 1, set size 3
1. button, 0:00 to 10:00: Intro
1. end of listitem, level 1, position 1, set size 3
1. listitem, level 1, position 2, set size 3
1. button, 10:00 to 40:00: Formulas
1. end of listitem, level 1, position 2, set size 3
1. listitem, level 1, position 3, set size 3
1. button, 40:00 to 1:02:05: Questions
1. end of listitem, level 1, position 3, set size 3
1. end of list, Chapters
1. end of region, Chapters
1. end of document
