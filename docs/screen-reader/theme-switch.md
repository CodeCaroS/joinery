<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# ThemeSwitch: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Mode and theme

1. document
1. group, Color mode
1. button, Light, not pressed
1. button, Dark, not pressed
1. button, System, pressed
1. end of group, Color mode
1. group, Theme
1. button, plain, pressed
1. button, blue, not pressed
1. button, contrast, not pressed
1. button, csv, not pressed
1. button, lunnoki, not pressed
1. button, pencil, not pressed
1. end of group, Theme
1. end of document

## One theme, mode only

1. document
1. group, Color mode
1. button, Light, not pressed
1. button, Dark, not pressed
1. button, System, pressed
1. end of group, Color mode
1. end of document
