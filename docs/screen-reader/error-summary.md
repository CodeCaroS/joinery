<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# ErrorSummary: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Two errors

1. document
1. group, There is a problem
1. alert
1. heading, There is a problem, level 2
1. list
1. listitem, level 1, position 1, set size 2
1. link, Enter an email address in the correct format, like name@example.com
1. end of listitem, level 1, position 1, set size 2
1. listitem, level 1, position 2, set size 2
1. link, Date of birth must include a month
1. end of listitem, level 1, position 2, set size 2
1. end of list
1. end of alert
1. end of group, There is a problem
1. end of document

## One error

1. document
1. group, There is a problem
1. alert
1. heading, There is a problem, level 2
1. list
1. listitem, level 1, position 1, set size 1
1. link, Enter the 6-digit code from the text message
1. end of listitem, level 1, position 1, set size 1
1. end of list
1. end of alert
1. end of group, There is a problem
1. end of document
