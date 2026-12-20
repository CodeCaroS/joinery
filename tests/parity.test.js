// Every example in the registry renders to exactly the documented HTML in React, Vue, Svelte and Jinja.
// This is what keeps the four integrations one design system instead of four.
import { describe, expect, test } from "vitest";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { normalize } from "./normalize.js";
import { renderers as js } from "./render.js";
import { renderJinja } from "./render-jinja.js";

const { elements } = loadRegistry();
const components = elements.filter(e => e.kind === "component");
// The Jinja macros (packages/python) render every example in one Python run.
const jinja = renderJinja();
const renderers = { ...js, jinja: async (el, ex) => jinja[el.name][ex.name] };

describe.each(components.map(c => [c.name, c]))("%s", (_, el) => {
  for (const ex of el.examples) {
    test.each(Object.keys(renderers))(`${ex.name} (%s)`, async fw => {
      const html = await renderers[fw](el, ex);
      expect(normalize(html)).toBe(normalize(ex.html));
    });
  }
});
