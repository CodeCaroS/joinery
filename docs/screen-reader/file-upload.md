<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# FileUpload: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Empty

1. document
1. Add videos or drop them here Add videos or drop them here
1. status
1. end of document

## Three files in different states

1. document
1. Add videos Add videos
1. list, Files
1. listitem, level 1, position 1, set size 3
1. clip.mp4 Uploading 12 MB · about 20 s left
1. progressbar, clip.mp4, max value 100, min value 0, current value 40%
1. end of listitem, level 1, position 1, set size 3
1. listitem, level 1, position 2, set size 3
1. intro.mov Failed 840 kB
1. paragraph
1. The connection dropped.
1. end of paragraph
1. button, Retry intro.mov, The connection dropped.
1. end of listitem, level 1, position 2, set size 3
1. listitem, level 1, position 3, set size 3
1. talk.mp4 Uploaded 3.0 GB
1. end of listitem, level 1, position 3, set size 3
1. end of list, Files
1. status
1. 1 of 3 uploaded, 1 failed: intro.mov (The connection dropped.)
1. end of status
1. end of document
