// Runs every registry/components/*.feature in React, Vue and Svelte, in a real browser.
import { afterEach, describe, test } from "vitest";
import { page } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";
import { parseFeature, runScenario } from "../../scripts/gherkin-lib.mjs";
import { steps } from "./steps.js";

const files = import.meta.glob("../../registry/components/*.feature", { query: "?raw", import: "default", eager: true });
const features = Object.entries(files).map(([uri, source]) => parseFeature(source, uri));
let world;
// Scenarios run in a compact window (Vitest's default 414 x 896); one that resizes it gets it back afterwards.
afterEach(async () => {
  world?.mounted?.destroy();
  for (const undo of world?.cleanup ?? []) undo();
  // A ThemeSwitch writes to the page and to storage; the next scenario starts clean.
  localStorage.clear();
  for (const key of ["theme", "scheme"]) delete document.documentElement.dataset[key];
  if (world?.resized) await page.viewport(414, 896);
  world = undefined;
});

for (const feature of features) {
  describe(feature.name, () => {
    for (const framework of ["react", "vue", "svelte", "jinja"]) {
      describe(framework, () => {
        for (const scenario of feature.scenarios) {
          test(scenario.name, async () => {
            world = { framework };
            await runScenario(scenario, steps, world);
          });
        }
      });
    }
  });
}
