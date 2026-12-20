<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# ConfirmDialog: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## Delete a file (closed, as rendered on the server)

1. document

## Delete a file (closed, as rendered on the server), open

1. document
1. dialog, Delete notes.txt?
1. dialog, Delete notes.txt?
1. heading, Delete notes.txt?, level 2
1. It is removed for good and cannot be restored.
1. button, Keep file
1. button, Delete file
1. end of dialog, Delete notes.txt?
1. end of document
