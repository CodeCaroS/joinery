// Runs every registry/components/*.feature in React, Vue and Svelte, in a real browser.
import { afterEach, describe, test } from "vitest";
import "@joinery/core/joinery.css";
import { parseFeature, runScenario } from "../../scripts/gherkin-lib.mjs";
import { steps } from "./steps.js";

const files = import.meta.glob("../../registry/components/*.feature", { query: "?raw", import: "default", eager: true });
const features = Object.entries(files).map(([uri, source]) => parseFeature(source, uri));
let world;
afterEach(() => { world?.mounted?.destroy(); world = undefined; });

for (const feature of features) {
  describe(feature.name, () => {
    for (const framework of ["react", "vue", "svelte"]) {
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
