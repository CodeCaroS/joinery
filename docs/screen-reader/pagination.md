<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Pagination: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Page 5 of 10, as links

1. document
1. navigation, Pages
1. list
1. listitem, level 1, position 1, set size 9
1. link, Previous
1. end of listitem, level 1, position 1, set size 9
1. listitem, level 1, position 2, set size 9
1. link, Page 1
1. end of listitem, level 1, position 2, set size 9
1. listitem, level 1, position 3, set size 9
1. more pages
1. end of listitem, level 1, position 3, set size 9
1. listitem, level 1, position 4, set size 9
1. link, Page 4
1. end of listitem, level 1, position 4, set size 9
1. listitem, level 1, position 5, set size 9
1. link, Page 5, current page
1. end of listitem, level 1, position 5, set size 9
1. listitem, level 1, position 6, set size 9
1. link, Page 6
1. end of listitem, level 1, position 6, set size 9
1. listitem, level 1, position 7, set size 9
1. more pages
1. end of listitem, level 1, position 7, set size 9
1. listitem, level 1, position 8, set size 9
1. link, Page 10
1. end of listitem, level 1, position 8, set size 9
1. listitem, level 1, position 9, set size 9
1. link, Next
1. end of listitem, level 1, position 9, set size 9
1. end of list
1. end of navigation, Pages
1. end of document

## First of 3, as buttons

1. document
1. navigation, Pages
1. list
1. listitem, level 1, position 1, set size 5
1. button, Previous, disabled
1. end of listitem, level 1, position 1, set size 5
1. listitem, level 1, position 2, set size 5
1. button, Page 1, current page
1. end of listitem, level 1, position 2, set size 5
1. listitem, level 1, position 3, set size 5
1. button, Page 2
1. end of listitem, level 1, position 3, set size 5
1. listitem, level 1, position 4, set size 5
1. button, Page 3
1. end of listitem, level 1, position 4, set size 5
1. listitem, level 1, position 5, set size 5
1. button, Next
1. end of listitem, level 1, position 5, set size 5
1. end of list
1. end of navigation, Pages
1. end of document

## With icons

1. document
1. navigation, Pages
1. list
1. listitem, level 1, position 1, set size 9
1. link, Previous
1. end of listitem, level 1, position 1, set size 9
1. listitem, level 1, position 2, set size 9
1. link, Page 1
1. end of listitem, level 1, position 2, set size 9
1. listitem, level 1, position 3, set size 9
1. more pages
1. end of listitem, level 1, position 3, set size 9
1. listitem, level 1, position 4, set size 9
1. link, Page 4
1. end of listitem, level 1, position 4, set size 9
1. listitem, level 1, position 5, set size 9
1. link, Page 5, current page
1. end of listitem, level 1, position 5, set size 9
1. listitem, level 1, position 6, set size 9
1. link, Page 6
1. end of listitem, level 1, position 6, set size 9
1. listitem, level 1, position 7, set size 9
1. more pages
1. end of listitem, level 1, position 7, set size 9
1. listitem, level 1, position 8, set size 9
1. link, Page 10
1. end of listitem, level 1, position 8, set size 9
1. listitem, level 1, position 9, set size 9
1. link, Next
1. end of listitem, level 1, position 9, set size 9
1. end of list
1. end of navigation, Pages
1. end of document
