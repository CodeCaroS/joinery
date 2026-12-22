<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Stepper: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Second of four, first one links back

1. document
1. paragraph
1. Step 2 of 4: Payment
1. end of paragraph
1. list, Steps
1. listitem, level 1, position 1, set size 4
1. link, Account (done)
1. end of listitem, level 1, position 1, set size 4
1. listitem, level 1, current step, position 2, set size 4
1. Payment
1. end of listitem, level 1, current step, position 2, set size 4
1. listitem, level 1, position 3, set size 4
1. Address
1. end of listitem, level 1, position 3, set size 4
1. listitem, level 1, position 4, set size 4
1. Review
1. end of listitem, level 1, position 4, set size 4
1. end of list, Steps
1. end of document

## Last step

1. document
1. paragraph
1. Step 3 of 3: Publish
1. end of paragraph
1. list, Steps
1. listitem, level 1, position 1, set size 3
1. Upload (done)
1. end of listitem, level 1, position 1, set size 3
1. listitem, level 1, position 2, set size 3
1. Check (done)
1. end of listitem, level 1, position 2, set size 3
1. listitem, level 1, current step, position 3, set size 3
1. Publish
1. end of listitem, level 1, current step, position 3, set size 3
1. end of list, Steps
1. end of document

## With icons

1. document
1. paragraph
1. Step 2 of 4: Payment
1. end of paragraph
1. list, Steps
1. listitem, level 1, position 1, set size 4
1. link, Account (done)
1. end of listitem, level 1, position 1, set size 4
1. listitem, level 1, current step, position 2, set size 4
1. Payment
1. end of listitem, level 1, current step, position 2, set size 4
1. listitem, level 1, position 3, set size 4
1. Address
1. end of listitem, level 1, position 3, set size 4
1. listitem, level 1, position 4, set size 4
1. Review
1. end of listitem, level 1, position 4, set size 4
1. end of list, Steps
1. end of document
