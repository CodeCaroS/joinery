// Every example in the registry renders to exactly the documented HTML in React, Vue and Svelte.
// This is what keeps the three packages one design system instead of three.
import { describe, expect, test } from "vitest";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { normalize } from "./normalize.js";
import { renderers } from "./render.js";

const { elements } = loadRegistry();
const components = elements.filter(e => e.kind === "component");

describe.each(components.map(c => [c.name, c]))("%s", (_, el) => {
  for (const ex of el.examples) {
    test.each(Object.keys(renderers))(`${ex.name} (%s)`, async fw => {
      const html = await renderers[fw](el, ex);
      expect(normalize(html)).toBe(normalize(ex.html));
    });
  }
});
