<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Tabs: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Account settings

1. document
1. tablist, Account, orientated horizontally
1. tab, Profile, selected, 1 control, position 1, set size 3
1. tab, Security, not selected, 1 control, position 2, set size 3
1. tab, Billing, not selected, 1 control, position 3, set size 3
1. end of tablist, Account, orientated horizontally
1. tabpanel, Profile
1. Name, picture and the e-mail address others see.
1. end of tabpanel, Profile
1. end of document

## Manual activation, second tab selected

1. document
1. tablist, Example code, orientated horizontally
1. tab, React, not selected, 1 control, position 1, set size 2
1. tab, Vue, selected, 1 control, position 2, set size 2
1. end of tablist, Example code, orientated horizontally
1. tabpanel, Vue
1. import { Tabs } from "@codecaros/joinery-vue"
1. end of tabpanel, Vue
1. end of document

## With icons

1. document
1. tablist, Account, orientated horizontally
1. tab, Profile, selected, 1 control, position 1, set size 3
1. tab, Security, not selected, 1 control, position 2, set size 3
1. tab, Billing, not selected, 1 control, position 3, set size 3
1. end of tablist, Account, orientated horizontally
1. tabpanel, Profile
1. Name, picture and the e-mail address others see.
1. end of tabpanel, Profile
1. end of document
