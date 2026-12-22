# Weak-prompt check

Does an agent that knows nothing but joinery's own instructions build good pages from a vague sentence? A mistake that comes back is a gap in joinery, so it is fixed there, never in the prompt.

1. `npm run eval` gives every prompt in [prompts.json](prompts.json) to Claude Code in an empty project that holds `AGENTS.md`, `DESIGN.md`, the skill, `docs/graph.json`, the element pages, the CSS and the behaviors. The pages land in `runs/<version>/`. It needs the `claude` command, signed in, costs about 5 dollars and runs only by hand.
2. [score.mjs](score.mjs) reads each page: the components it picked, and what it got wrong (invented classes, unknown tokens, restyled components, raw colors and sizes, anti-patterns, bare controls, missing parts, copy). A browser adds axe, script errors and sideways scrolling at 390 and 1280 px. The result is `runs/<version>/results.json`.
3. What is wrong in two or more pages gets fixed in joinery: a rule, a `whenNotToUse`, an example or a check.
4. Run it again under the new version and compare. The Playground on the docs site shows the last two runs side by side, both drawn with the current CSS.

One run is a sample, not a measurement: the same prompt gives another page the next time. Look at what returns, not at single numbers.

`npm run eval -- --score <version>` scores saved pages again without the agent, `--only menus,orders` takes some prompts, `--label <name>` saves under another name, `--shots <folder>` adds screenshots. On a machine where Playwright has no browser of its own, set `CHROMIUM` to one.
