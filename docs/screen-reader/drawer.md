<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Drawer: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Closed (as rendered on the server)

1. document

## Closed (as rendered on the server), open

1. document
1. dialog, Menu
1. dialog, Menu
1. heading, Menu, level 2
1. button, Close
1. navigation, Menu
1. list
1. listitem, level 1, position 1, set size 4
1. link, Queue
1. end of listitem, level 1, position 1, set size 4
1. listitem, level 1, position 2, set size 4
1. link, Library, current page
1. end of listitem, level 1, position 2, set size 4
1. listitem, level 1, position 3, set size 4
1. link, Found
1. end of listitem, level 1, position 3, set size 4
1. listitem, level 1, position 4, set size 4
1. link, Settings
1. end of listitem, level 1, position 4, set size 4
1. end of list
1. end of navigation, Menu
1. end of dialog, Menu
1. end of document

## Details at the end edge

1. document

## Details at the end edge, open

1. document
1. dialog, Ana Weber
1. dialog, Ana Weber
1. heading, Ana Weber, level 2
1. button, Close
1. 4 people, paid on 12 December.
1. end of dialog, Ana Weber
1. end of document
