<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Checkbox: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Consent, unchecked

1. document
1. checkbox, Send me the monthly joinery newsletter by e-mail, You can unsubscribe in every issue., not checked
1. Send me the monthly joinery newsletter by e-mail
1. paragraph
1. You can unsubscribe in every issue.
1. end of paragraph
1. end of document

## Checked with an error

1. document
1. checkbox, I have read the terms, Please confirm again after the update., checked, invalid
1. I have read the terms
1. paragraph
1. Please confirm again after the update.
1. end of paragraph
1. end of document

## Done on a shopping list

1. document
1. checkbox, 500 g flour, checked
1. 500 g flour
1. end of document
