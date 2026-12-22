<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# SegmentedControl: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Theme switch

1. document
1. group, Theme
1. button, plain, pressed
1. button, blue, not pressed
1. end of group, Theme
1. end of document

## With icons

1. document
1. group, View
1. button, List, pressed
1. button, Calendar, not pressed
1. button, Starred, not pressed
1. end of group, View
1. end of document
