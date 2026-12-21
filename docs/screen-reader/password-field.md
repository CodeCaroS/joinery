<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# PasswordField: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Sign in

1. document
1. Password Password
1. button, Show password, 1 control
1. status
1. end of document

## New password with rules

1. document
1. New password New password, At least 12 characters.
1. button, Show password, 1 control
1. status
1. paragraph
1. At least 12 characters.
1. end of paragraph
1. end of document
