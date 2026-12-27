<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# CheckboxGroup: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Days of the week

1. document
1. group, Which days?, Select all that apply.
1. Which days?
1. paragraph
1. Select all that apply.
1. end of paragraph
1. checkbox, Monday, checked
1. Monday
1. checkbox, Tuesday, not checked
1. Tuesday
1. checkbox, Wednesday, not checked
1. Wednesday
1. checkbox, Thursday, checked
1. Thursday
1. checkbox, Friday, not checked
1. Friday
1. checkbox, Saturday, not checked
1. Saturday
1. checkbox, Sunday, not checked
1. Sunday
1. end of group, Which days?, Select all that apply.
1. end of document

## A long list that scrolls

1. document
1. group, Recipes for the shopping list
1. Recipes for the shopping list
1. checkbox, Apple crumble, not checked
1. Apple crumble
1. checkbox, Bean stew, not checked
1. Bean stew
1. checkbox, Bread with seeds, not checked
1. Bread with seeds
1. checkbox, Carrot soup, not checked
1. Carrot soup
1. checkbox, Chickpea curry, not checked
1. Chickpea curry
1. checkbox, Dumplings, not checked
1. Dumplings
1. checkbox, Fried rice, not checked
1. Fried rice
1. checkbox, Lentil salad, checked
1. Lentil salad
1. checkbox, Noodles with peanut sauce, not checked
1. Noodles with peanut sauce
1. checkbox, Pancakes, not checked
1. Pancakes
1. checkbox, Pizza, not checked
1. Pizza
1. checkbox, Potato gratin, not checked
1. Potato gratin
1. checkbox, Risotto, not checked
1. Risotto
1. checkbox, Tomato tart, not checked
1. Tomato tart
1. end of group, Recipes for the shopping list
1. end of document

## With hints and an error

1. document
1. group, How should we remind you?, Select at least one way to remind you.
1. How should we remind you?
1. paragraph
1. Select at least one way to remind you.
1. end of paragraph
1. checkbox, E-mail, The evening before Select at least one way to remind you., not checked, invalid
1. E-mail
1. paragraph
1. The evening before
1. end of paragraph
1. checkbox, Notification, One hour before, on this device Select at least one way to remind you., not checked, invalid
1. Notification
1. paragraph
1. One hour before, on this device
1. end of paragraph
1. end of group, How should we remind you?, Select at least one way to remind you.
1. end of document
