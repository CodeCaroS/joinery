<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Button: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Primary

1. document
1. button, Save changes
1. end of document

## Secondary while loading

1. document
1. button, Export, busy
1. end of document

## Disabled with a reason

1. document
1. button, Publish, disabled
1. end of document

## Small, in a dense row

1. document
1. button, Retry
1. end of document

## With icons

1. document
1. button, New project
1. end of document
