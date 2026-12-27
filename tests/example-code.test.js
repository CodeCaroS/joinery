// The code the docs show runs as it stands: every example of a component and every whole page (registry/pages), in
// React, Vue, Svelte and Jinja, renders the documented HTML.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { render as renderSvelte } from "svelte/server";
import { afterAll, describe, expect, test } from "vitest";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { codeOf, treeOf } from "../scripts/example-code.mjs";
import { normalize } from "./normalize.js";
import { renderJinjaSources } from "./render-jinja.js";

const dir = fileURLToPath(new URL("../.examples-check", import.meta.url));
const { elements } = loadRegistry();
const byName = new Map(elements.filter(e => e.kind === "component").map(e => [e.name, e]));
const cases = [
  ...[...byName.values()].flatMap(el => el.examples.map((ex, i) => ({ name: `${el.name}: ${ex.name}`, file: `${el.id}-${i + 1}`, html: ex.html, code: codeOf(treeOf(el, ex), byName) }))),
  ...elements.filter(e => e.kind === "page").map(el => ({ name: `Page: ${el.name}`, file: el.id, page: el, html: el.examples[0].html, code: codeOf(el.body, byName) })),
];
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const jinja = renderJinjaSources(cases.map(c => c.code.jinja));
const EXT = { react: ".jsx", vue: ".vue", svelte: ".svelte" };
const load = async (c, fw) => {
  const path = `${dir}/${c.file}${EXT[fw]}`;
  // Vite reads a fixed src in a Vue template from public/, where the example's pictures are not.
  writeFileSync(path, fw === "vue" ? c.code.vue.replace(/ src="(\/[^"]+)"/g, ` :src="'$1'"`) : c.code[fw]);
  return (await import(/* @vite-ignore */ path)).default;
};
const render = {
  react: async c => renderToStaticMarkup(createElement(await load(c, "react"))),
  vue: async c => renderToString(createSSRApp(await load(c, "vue"))),
  svelte: async c => renderSvelte(await load(c, "svelte")).body,
  jinja: async c => jinja[cases.indexOf(c)],
};

describe.each(Object.keys(render))("%s", fw => {
  test.each(cases.map(c => [c.name, c]))("%s", async (_, c) => {
    const html = await render[fw](c);
    // The HTML of a page is kept beside it and written by `npx vitest -u`; an example's stands in its registry file.
    if (c.page && fw === "react") await expect(`${html.replace(/<link rel="preload"[^>]*>|<!--.*?-->/g, "")}\n`).toMatchFileSnapshot(`../registry/pages/${c.page.id}.html`);
    else expect(normalize(html), c.code[fw]).toBe(normalize(c.html));
  });
});
