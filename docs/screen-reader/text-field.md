<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# TextField: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Textarea with hint

1. document
1. Links
1. textbox, Links, One per line, any text works.
1. paragraph
1. One per line, any text works.
1. end of paragraph
1. end of document

## Input with error

1. document
1. Email
1. textbox, Email, Enter an address with an @., invalid
1. paragraph
1. Enter an address with an @.
1. end of paragraph
1. end of document

## One-time code

1. document
1. Code from the SMS
1. textbox, Code from the SMS
1. end of document

## Date with a range

1. document
1. Publish on Publish on, Within the next year.
1. paragraph
1. Within the next year.
1. end of paragraph
1. end of document

## Short field for a code

1. document
1. Security code
1. textbox, Security code
1. end of document

## Medium field for a city

1. document
1. City
1. textbox, City
1. end of document

## Price with a currency prefix

1. document
1. Price €
1. textbox, Price, €
1. end of document

## Weight with a unit suffix

1. document
1. Weight
1. textbox, Weight, kg Rounded to one decimal.
1. kg
1. paragraph
1. Rounded to one decimal.
1. end of paragraph
1. end of document

## Search with a clear button

1. document
1. Search
1. searchbox, Search, chairs
1. button, Clear Search, 1 control
1. end of document

## Read-only with a hint

1. document
1. Plan
1. textbox, Plan, Free, Change it under Billing., read only
1. paragraph
1. Change it under Billing.
1. end of paragraph
1. end of document

## Email address

1. document
1. Email address
1. textbox, Email address
1. end of document

## Number that is not an amount

1. document
1. Membership number
1. textbox, Membership number, 8 digits, on the back of your card.
1. paragraph
1. 8 digits, on the back of your card.
1. end of paragraph
1. end of document

## Chat message with a send key

1. document
1. Message
1. textbox, Message
1. end of document
