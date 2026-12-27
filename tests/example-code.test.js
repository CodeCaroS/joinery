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

test("a value the app holds is bound both ways, and a dialog gets its state", () => {
  const code = codeOf([{ c: "TextField", props: { id: "first-name", label: "Name", value: "Ada" } }, { c: "Select", props: { id: "sort", label: "Sort", value: "new", options: [] } },
    { c: "Checkbox", props: { id: "terms", label: "Terms", checked: true } }, { c: "Button", opens: "gone", children: ["Delete"] },
    { c: "ConfirmDialog", props: { id: "gone", title: "Delete it?", confirmLabel: "Delete", cancelLabel: "Keep" }, children: ["For good."] }], byName);
  const has = (fw, ...lines) => { for (const line of lines) expect(code[fw]).toContain(line); };
  has("react", 'const [firstName, setFirstName] = useState("Ada");', "value={firstName}", "onChange={event => setFirstName(event.target.value)}", "value={sort} onChange={setSort}", "checked={terms} onChange={setTerms}",
    "onClick={() => setGoneOpen(true)}", "open={goneOpen}", "onConfirm={() => setGoneOpen(false)}", "onCancel={() => setGoneOpen(false)}");
  has("vue", 'const firstName = ref("Ada");', 'v-model="firstName"', 'v-model="sort"', 'v-model="terms"', '@click="goneOpen = true"', ':open="goneOpen"', '@confirm="goneOpen = false"', '@cancel="goneOpen = false"');
  has("svelte", 'let firstName = $state("Ada");', "bind:value={firstName}", "bind:value={sort}", "bind:checked={terms}", "onclick={() => (goneOpen = true)}", "open={goneOpen}", "onconfirm={() => (goneOpen = false)}");
});

describe.each(Object.keys(render))("%s", fw => {
  test.each(cases.map(c => [c.name, c]))("%s", async (_, c) => {
    const html = await render[fw](c);
    // The HTML of a page is kept beside it and written by `npx vitest -u`; an example's stands in its registry file.
    if (c.page && fw === "react") await expect(`${html.replace(/<link rel="preload"[^>]*>|<!--.*?-->/g, "")}\n`).toMatchFileSnapshot(`../registry/pages/${c.page.id}.html`);
    else expect(normalize(html), c.code[fw]).toBe(normalize(c.html));
  });
});
