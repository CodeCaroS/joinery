<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# CodeBlock: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## HTML snippet

1. document
1. paragraph
1. HTML
1. end of paragraph
1. button, Copy HTML
1. status
1. region, HTML
1. code
1. < p class = "jn-hint" > Saved </ p >
1. end of code
1. end of region, HTML
1. end of document

## TypeScript with line numbers

1. document
1. paragraph
1. TypeScript
1. end of paragraph
1. button, Copy TypeScript
1. status
1. region, TypeScript
1. code
1. import { createTheme } from "@codecaros/joinery-core/behaviors/create-theme.js"; // One accent in, a whole theme out const theme = createTheme({ name: "harbor", accent: "#0b6e99" }); export const ready: boolean = theme.colors.ink.length === 2;
1. end of code
1. end of region, TypeScript
1. end of document

## PHP

1. document
1. paragraph
1. PHP
1. end of paragraph
1. button, Copy PHP
1. status
1. region, PHP
1. code
1. <?php $items = [ 'csv' => 12, 'pdf' => 3 ]; foreach ($items as $type => $count) { echo "{$type}: {$count}\n"; # one line each }
1. end of code
1. end of region, PHP
1. end of document

## Wrapping a long line

1. document
1. paragraph
1. Command
1. end of paragraph
1. button, Copy command
1. status
1. region, Command
1. code
1. npm run theme -- new harbor --accent '#0b6e99' && npm run build && npm run site
1. end of code
1. end of region, Command
1. end of document
