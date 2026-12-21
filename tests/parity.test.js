// Every example in the registry renders to exactly the documented HTML in React, Vue, Svelte and Jinja.
// This is what keeps the four integrations one design system instead of four.
import { describe, expect, test } from "vitest";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { normalize } from "./normalize.js";
import { renderers as js } from "./render.js";
import { renderJinja, renderJinjaList } from "./render-jinja.js";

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

// Other attributes (aria-*, data-*, native ones such as autocomplete or required) reach the element the
// registry names in "attributes", in every integration (GUIDELINES: native attributes pass through).
const PROBE = "data-jn-probe";
const probed = components.map(el => ({ el, ex: { ...el.examples[0], props: { ...el.examples[0].props, [PROBE]: "1" } } }));
const jinjaProbed = renderJinjaList(probed.map(({ el, ex }) => ({ name: el.name, props: ex.props, text: ex.text, child: ex.child })));
const probeRenderers = { ...js, jinja: async (el) => jinjaProbed[probed.findIndex(p => p.el === el)] };
describe.each(probed.map(p => [p.el.name, p]))("%s passes other attributes on", (_, { el, ex }) => {
  test.each(Object.keys(probeRenderers))(`to .${el.attributes} (%s)`, async fw => {
    const html = normalize(await probeRenderers[fw](el, ex));
    const tags = [...html.matchAll(/<[a-z][^>]*>/g)].map(m => m[0]).filter(t => t.includes(`${PROBE}="1"`));
    expect(tags).toHaveLength(1);
    expect(tags[0].match(/class="([^"]*)"/)?.[1].split(" ")).toContain(el.attributes);
  });
});
