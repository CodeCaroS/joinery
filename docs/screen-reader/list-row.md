<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# ListRow: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Running

1. document
1. list
1. listitem, level 1, position 1, set size 1
1. Running
1. paragraph
1. link, Interview, part 2
1. end of paragraph
1. paragraph
1. tiktok.com/@codecaros
1. end of paragraph
1. progressbar, Interview, part 2: progress, max value 100, min value 0, current value 40%
1. end of listitem, level 1, position 1, set size 1
1. end of list
1. end of document

## Failed, with a hint

1. document
1. list
1. listitem, level 1, position 1, set size 1
1. Failed
1. paragraph
1. Lecture 7
1. end of paragraph
1. paragraph
1. lecture-7.mp4
1. end of paragraph
1. paragraph
1. The file has no audio track.
1. end of paragraph
1. paragraph
1. Check the export settings, then retry.
1. end of paragraph
1. button, Retry
1. end of listitem, level 1, position 1, set size 1
1. end of list
1. end of document

## Waiting

1. document
1. list
1. listitem, level 1, position 1, set size 1
1. Waiting
1. paragraph
1. Recipe video
1. end of paragraph
1. paragraph
1. youtube.com
1. end of paragraph
1. end of listitem, level 1, position 1, set size 1
1. end of list
1. end of document

## With icons

1. document
1. list
1. listitem, level 1, position 1, set size 1
1. Running
1. paragraph
1. link, Interview, part 2
1. end of paragraph
1. paragraph
1. tiktok.com/@codecaros
1. end of paragraph
1. progressbar, Interview, part 2: progress, max value 100, min value 0, current value 40%
1. end of listitem, level 1, position 1, set size 1
1. end of list
1. end of document
