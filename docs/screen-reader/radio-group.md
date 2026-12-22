<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# RadioGroup: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Delivery, one preselected

1. document
1. radiogroup, Delivery Delivery
1. radio, Standard, 3 to 5 days, checked, position 1, set size 3
1. Standard, 3 to 5 days
1. radio, Express, next day, not checked, position 2, set size 3
1. Express, next day
1. radio, Pick up in the shop, not checked, position 3, set size 3
1. Pick up in the shop end of radiogroup, Delivery
1. end of document

## Question with a hint and an error

1. document
1. radiogroup, How should we contact you?, We only use it for this order. Choose how we should contact you., invalid How should we contact you?
1. paragraph
1. We only use it for this order.
1. end of paragraph
1. paragraph
1. Choose how we should contact you.
1. end of paragraph
1. radio, E-mail, Choose how we should contact you., not checked, position 1, set size 2
1. E-mail
1. radio, Phone, Choose how we should contact you., not checked, position 2, set size 2
1. Phone end of radiogroup, How should we contact you?, We only use it for this order. Choose how we should contact you., invalid
1. end of document
