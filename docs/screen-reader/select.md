<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Select: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Sort order

1. document
1. Sort by
1. combobox, Sort by, new, has popup listbox, not expanded
1. option, Newest first, new, selected, position 1, set size 3
1. option, Oldest first, old, not selected, position 2, set size 3
1. option, Longest first, long, not selected, position 3, set size 3
1. end of combobox, Sort by, new, has popup listbox, not expanded
1. end of document

## Short select for a month

1. document
1. Month
1. combobox, Month, 01, has popup listbox, not expanded
1. option, January, 01, selected, position 1, set size 2
1. option, February, 02, not selected, position 2, set size 2
1. end of combobox, Month, 01, has popup listbox, not expanded
1. end of document
