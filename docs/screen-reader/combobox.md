<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Combobox: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## One choice

1. document
1. Country
1. combobox, Country, Type to search., has popup listbox, not expanded, autocomplete in list, 1 control
1. status
1. paragraph
1. Type to search.
1. end of paragraph
1. end of document

## Several choices as chips

1. document
1. Topics
1. list, Topics
1. listitem, level 1, position 1, set size 2
1. button, Remove Design
1. end of listitem, level 1, position 1, set size 2
1. listitem, level 1, position 2, set size 2
1. button, Remove Accessibility
1. end of listitem, level 1, position 2, set size 2
1. end of list, Topics
1. combobox, Topics, has popup listbox, not expanded, autocomplete in list, 1 control
1. status
1. end of document

## Results the app loads

1. document
1. Person
1. combobox, Person, has popup listbox, not expanded, autocomplete in list, 1 control
1. status
1. end of document
