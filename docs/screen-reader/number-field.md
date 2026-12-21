<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# NumberField: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Guests

1. document
1. Guests
1. button, Decrease Guests, 1 control
1. −
1. end of button, Decrease Guests, 1 control
1. spinbutton, Guests, 2, max value 12, min value 1
1. button, Increase Guests, 1 control
1. +
1. end of button, Increase Guests, 1 control
1. status
1. end of document

## Weight with a unit and a hint

1. document
1. Weight
1. button, Decrease Weight, 1 control
1. −
1. end of button, Decrease Weight, 1 control
1. spinbutton, Weight, 2.5, kg In steps of half a kilo., min value 0
1. kg
1. button, Increase Weight, 1 control
1. +
1. end of button, Increase Weight, 1 control
1. status
1. paragraph
1. In steps of half a kilo.
1. end of paragraph
1. end of document

## Empty with an error

1. document
1. Duration
1. button, Decrease Duration, 1 control
1. −
1. end of button, Decrease Duration, 1 control
1. spinbutton, Duration, min Enter a duration between 5 and 240 minutes., invalid, max value 240, min value 5
1. min
1. button, Increase Duration, 1 control
1. +
1. end of button, Increase Duration, 1 control
1. status
1. paragraph
1. Enter a duration between 5 and 240 minutes.
1. end of paragraph
1. end of document
