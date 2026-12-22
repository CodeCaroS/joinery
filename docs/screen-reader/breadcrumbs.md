<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# Breadcrumbs: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Three levels

1. document
1. navigation, Breadcrumb
1. list
1. listitem, level 1, position 1, set size 2
1. link, Components
1. end of listitem, level 1, position 1, set size 2
1. listitem, level 1, position 2, set size 2
1. current page Breadcrumbs end, current page
1. end of listitem, level 1, position 2, set size 2
1. end of list
1. end of navigation, Breadcrumb
1. end of document

## With icons

1. document
1. navigation, Breadcrumb
1. list
1. listitem, level 1, position 1, set size 2
1. link, Components
1. end of listitem, level 1, position 1, set size 2
1. listitem, level 1, position 2, set size 2
1. current page Breadcrumbs end, current page
1. end of listitem, level 1, position 2, set size 2
1. end of list
1. end of navigation, Breadcrumb
1. end of document
