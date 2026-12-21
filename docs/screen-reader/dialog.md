<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Dialog: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Closed (as rendered on the server)

1. document

## Closed (as rendered on the server), open

1. document
1. dialog, Remove 3 items?
1. dialog, Remove 3 items?
1. heading, Remove 3 items?, level 2
1. button, Close
1. They are removed from the queue.
1. end of dialog, Remove 3 items?
1. end of document
