<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# ToggleGroup: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Text style

1. document
1. toolbar, Text style, orientated horizontally
1. button, Bold, pressed
1. button, Italic, not pressed
1. button, Underline, not pressed
1. separator, orientated vertically, max value 100, min value 0
1. button, Code, not pressed
1. end of toolbar, Text style, orientated horizontally
1. end of document

## With icons

1. document
1. toolbar, Show, orientated horizontally
1. button, Starred, pressed
1. button, Hidden, not pressed
1. end of toolbar, Show, orientated horizontally
1. end of document
