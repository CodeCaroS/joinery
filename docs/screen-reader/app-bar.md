<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# AppBar: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Three destinations

1. document
1. banner
1. link, Skip to content
1. link, unsaid
1. navigation, Main
1. list
1. listitem, level 1, position 1, set size 3
1. link, Queue, current page
1. end of listitem, level 1, position 1, set size 3
1. listitem, level 1, position 2, set size 3
1. link, Library
1. end of listitem, level 1, position 2, set size 3
1. listitem, level 1, position 3, set size 3
1. link, Settings
1. end of listitem, level 1, position 3, set size 3
1. end of list
1. end of navigation, Main
1. end of banner
1. end of document

## Name only, no skip link

1. document
1. banner
1. link, joinery
1. end of banner
1. end of document

## With icons

1. document
1. banner
1. link, Skip to content
1. link, unsaid
1. navigation, Main
1. list
1. listitem, level 1, position 1, set size 3
1. link, Queue, current page
1. end of listitem, level 1, position 1, set size 3
1. listitem, level 1, position 2, set size 3
1. link, Library
1. end of listitem, level 1, position 2, set size 3
1. listitem, level 1, position 3, set size 3
1. link, Settings
1. end of listitem, level 1, position 3, set size 3
1. end of list
1. end of navigation, Main
1. end of banner
1. end of document
