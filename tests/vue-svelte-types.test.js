// Type declarations of the Vue and Svelte packages and of core's behaviors (#259): the examples of the registry
// and the calls an app makes compile in strict mode, checked by the tools apps use (vue-tsc, svelte-check, tsc);
// wrong calls don't.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, expect, test } from "vitest";
import { vueApi } from "../scripts/api-lib.mjs";
import { loadRegistry } from "../scripts/registry-lib.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = `${root}.types-check`; // not in node_modules, where svelte-check finds no files
const components = loadRegistry().elements.filter(e => e.kind === "component");
const compilerOptions = { strict: true, noEmit: true, target: "es2022", module: "esnext", moduleResolution: "bundler", types: [], lib: ["es2023", "dom", "dom.iterable"], skipLibCheck: false };
const run = (script, args, cwd = dir) => { const r = spawnSync(process.execPath, [...script, ...args], { encoding: "utf8", cwd }); return { out: r.stdout + r.stderr, status: r.status }; };
const project = (name, files, options = {}, extra = {}) => {
  mkdirSync(`${dir}/${name}`, { recursive: true });
  for (const [file, text] of Object.entries(files)) writeFileSync(`${dir}/${name}/${file}`, text);
  writeFileSync(`${dir}/${name}/tsconfig.json`, JSON.stringify({ include: ["*"], compilerOptions: { ...compilerOptions, ...options }, ...extra }));
  return `${dir}/${name}`;
};
beforeAll(() => { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); });
afterAll(() => rmSync(dir, { recursive: true, force: true }));

// Each example as an object of the component's props type. rename: what the framework calls a prop, null for a slot.
const examples = (pkg, rename) => `import type * as J from "@codecaros/joinery-${pkg}";\n${components.flatMap(el => el.examples.map((ex, i) => {
  const props = Object.fromEntries(Object.entries(ex.props ?? {}).map(([k, v]) => [rename(el, k), v]).filter(([k]) => k !== null).map(([k, v]) => [k === "readOnly" && el.name === "TextField" ? "readonly" : k, v])); // readOnly is React's spelling
  return `export const ${el.name}${i}: J.${el.name}Props = ${JSON.stringify(props)};`;
})).join("\n")}\n`;
const isContent = (el, k) => /^content$|=>/.test(el.props.find(p => p.name === k)?.type ?? "");

const VUE = `<script setup lang="ts">
import { ref } from "vue";
import { ActionBar, AppBar, Button, Checkbox, CheckboxGroup, Combobox, DescriptionList, Dialog, FileUpload, Icon, NumberField, PasswordField, RangeSlider, SegmentedControl, Select, Table, Tabs, TextField, ToggleGroup, TreeView,
  setIcons, setLink, type AppBarItem } from "@codecaros/joinery-vue";

setIcons({ close: "fa-solid fa-xmark", add: ["M4 12L20 12"] });
setLink(null);
const items: AppBarItem[] = [{ href: "/", label: "Home", current: true, iconStart: Icon }];
const options = [{ value: "list", label: "List" }, { value: "grid", label: "Grid" }] as const;
const layout = ref<"list" | "grid">("list");
const layouts = ref<("list" | "grid")[]>([]);
const name = ref("");
const topics = ref<string[]>([]);
const count = ref<number | null>(null);
const range = ref<[number, number]>([20, 80]);
const on = ref(false);
const button = ref<InstanceType<typeof Button>>();
const height = () => (button.value?.$el as HTMLElement).offsetHeight + (button.value?.$props.size ?? "").length;
const rows = [{ title: "One", length: 3 }];
</script>

<template>
  <AppBar title="unsaid" :items="items" with-bottom-bar data-test="bar"><template #logo><img alt="" src="/l.svg"></template>Tools</AppBar>
  <Button type="submit" variant="danger" aria-describedby="x" class="wide" @click="event => event.preventDefault()"><template #iconStart><b /></template>Save</Button>
  <TextField id="a" label="Name" v-model="name" type="email" autocomplete="email" required />
  <TextField id="b" label="Note" multiline rows="4" />
  <PasswordField id="p" label="Password" v-model="name" @toggle="visible => (on = visible)" />
  <Button ref="button" @click="height()">Measure</Button>
  <Checkbox id="c" label="On" v-model="on" todo />
  <CheckboxGroup id="d" label="Layouts" :options="options" v-model="layouts" scroll />
  <SegmentedControl label="Layout" :options="options" v-model="layout" />
  <Select id="e" label="Layout" :options="options" v-model="layout" />
  <Combobox id="f" label="Topics" multiple :options="[{ value: 'a', label: 'A' }]" v-model="topics" />
  <NumberField id="g" label="Count" v-model="count" />
  <RangeSlider label="Price" v-model="range" />
  <ToggleGroup label="Layouts" :items="[...options]" v-model="layouts" />
  <TreeView id="t" label="Files" :items="[{ value: 'list', label: 'List', children: [{ value: 'grid', label: 'Grid' }] }]" v-model="layout" />
  <Tabs id="h" label="Parts" :tabs="options" v-model="layout"><template #panel="{ tab }">{{ tab.label.toUpperCase() }}</template></Tabs>
  <DescriptionList :items="[{ label: 'Site', value: 'x' }]"><template #display="{ item }"><a href="/">{{ item.value }}</a></template></DescriptionList>
  <Dialog id="i" title="Sure?" :open="on" size="wide" @close="on = false"><template #actions><Button>Yes</Button></template>Text</Dialog>
  <FileUpload label="Add" :files="[]" @add="files => files.map(f => f.name)" />
  <Table id="j" caption="Clips" :columns="[{ key: 'title', label: 'Title' }]" :rows="rows" sticky-header @sort="({ key, direction }) => [key, direction === 'ascending']" />
  <ActionBar><Button>Save</Button></ActionBar>
  <!-- @vue-expect-error a title is required -->
  <AppBar />
  <!-- @vue-expect-error no such variant -->
  <Button variant="huge">Save</Button>
  <!-- @vue-expect-error a password is text -->
  <PasswordField id="q" label="Password" @update:model-value="(value: number) => value" />
  <!-- @vue-expect-error a switch reports a boolean -->
  <Checkbox id="k" label="On" @update:model-value="(value: string) => value" />
  <!-- @vue-expect-error one value, not a list, without multiple -->
  <Combobox id="l" label="Country" :options="[]" :model-value="['de']" />
</template>
`;

test("Vue: every example and an app's usual calls compile with vue-tsc, wrong calls don't", () => {
  const cwd = project("vue", { "App.vue": VUE, "examples.ts": examples("vue", (el, k) => (isContent(el, k) ? null : k === (el.model ?? "value") && el.name !== "TextField" && /modelValue/.test(readFileSync(`${root}packages/vue/src/${el.name}.vue`, "utf8")) ? "modelValue" : k)),
    // vue-tsc works on TypeScript 5, what Vue apps have; the project's own typescript is version 7.
    "run.cjs": 'require("vue-tsc").run(require.resolve("typescript-5/lib/tsc"));' }, { jsx: "preserve" }, { include: ["*.vue", "*.ts"], vueCompilerOptions: { strictTemplates: false } });
  const r = run([`${cwd}/run.cjs`], ["-p", cwd]);
  expect(r.out).toBe("");
  expect(r.status).toBe(0);
}, 90_000);

const SVELTE = `<script lang="ts">
  import { ActionBar, AppBar, Button, Checkbox, CheckboxGroup, Combobox, DescriptionList, Dialog, FileUpload, NumberField, RangeSlider, SegmentedControl, Select, Table, Tabs, TextField, ToggleGroup, TreeView,
    setIcons, type AppBarItem } from "@codecaros/joinery-svelte";
  setIcons({ close: "fa-solid fa-xmark", add: ["M4 12L20 12"] });
  const items: AppBarItem[] = [{ href: "/", label: "Home", current: true, iconStart: "home" }];
  const options = [{ value: "list", label: "List" }, { value: "grid", label: "Grid" }] as const;
  let layout = $state<"list" | "grid">("list");
  let layouts = $state<("list" | "grid")[]>([]);
  let name = $state("");
  let topics = $state<string[]>([]);
  let count = $state<number | null>(null);
  let range = $state<[number, number]>([20, 80]);
  let on = $state(false);
</script>

{#snippet star()}<b>*</b>{/snippet}
<AppBar title="unsaid" {items} withBottomBar data-test="bar">Tools</AppBar>
<Button type="submit" variant="danger" aria-describedby="x" class="wide" iconStart={star} onclick={event => event.preventDefault()}>Save</Button>
<TextField id="a" label="Name" bind:value={name} type="email" autocomplete="email" required />
<TextField id="b" label="Note" multiline rows={4} />
<Checkbox id="c" label="On" bind:checked={on} todo />
<CheckboxGroup id="d" label="Layouts" {options} bind:value={layouts} scroll />
<SegmentedControl label="Layout" {options} bind:value={layout} />
<Select id="e" label="Layout" {options} value={layout} onchange={v => (layout = v)} />
<Combobox id="f" label="Topics" multiple options={[{ value: "a", label: "A" }]} bind:value={topics} />
<NumberField id="g" label="Count" bind:value={count} />
<RangeSlider label="Price" bind:value={range} />
<ToggleGroup label="Layouts" items={[...options]} bind:value={layouts} />
<TreeView id="t" label="Files" items={[{ value: "list", label: "List", children: [{ value: "grid", label: "Grid" }] }]} bind:value={layout} />
<Tabs id="h" label="Parts" tabs={options} bind:value={layout}>{#snippet panel(tab)}{tab.label.toUpperCase()}{/snippet}</Tabs>
<DescriptionList items={[{ label: "Site", value: "x" }]}>{#snippet display(item)}<a href="/">{item.value}</a>{/snippet}</DescriptionList>
<Dialog id="i" title="Sure?" open={on} size="wide" onclose={() => (on = false)}>Text{#snippet actions()}<Button>Yes</Button>{/snippet}</Dialog>
<FileUpload label="Add" files={[]} onadd={files => files.map(f => f.name)} />
<Table id="j" caption="Clips" columns={[{ key: "title", label: "Title" }]} rows={[{ title: "One" }]} stickyHeader onsort={({ key, direction }) => [key, direction === "ascending"]} />
<ActionBar><Button>Save</Button></ActionBar>
`;
// svelte-check knows no expected errors in markup: each line of this file must be one.
const SVELTE_WRONG = `<script lang="ts">import { AppBar, Button, Checkbox, Combobox } from "@codecaros/joinery-svelte";</script>
<AppBar />
<Button variant="huge">Save</Button>
<Checkbox id="k" label="On" onchange={(value: string) => value} />
<Combobox id="l" label="Country" options={[]} value={["de"]} />
`;

test("Svelte: every example and an app's usual calls compile with svelte-check, wrong calls don't", () => {
  const cwd = project("svelte", { "App.svelte": SVELTE, "Wrong.svelte": SVELTE_WRONG, "examples.ts": examples("svelte", (el, k) => (isContent(el, k) ? null : k)),
    // svelte-check asks for "typescript", which is version 7 here; Svelte apps still have version 5.
    "ts5.cjs": 'const M = require("node:module"), find = M._resolveFilename; M._resolveFilename = (name, ...rest) => find(name.replace(/^typescript(?=$|\\/)/, "typescript-5"), ...rest);' });
  const r = run(["-r", `${cwd}/ts5.cjs`, `${root}node_modules/svelte-check/bin/svelte-check`], ["--workspace", cwd, "--tsconfig", `${cwd}/tsconfig.json`, "--output", "machine"], cwd);
  const found = r.out.split("\n").filter(l => /^\d+ (ERROR|WARNING|FAILURE)/.test(l));
  expect(found.filter(l => !l.includes('"Wrong.svelte"'))).toEqual([]);
  expect(found.map(l => Number(l.match(/" (\d+):/)[1]))).toEqual([2, 3, 4, 5]);
}, 90_000);

const behaviors = `${root}packages/core/behaviors/`;
const typed = readdirSync(behaviors).filter(f => f.endsWith(".d.ts")).map(f => f.slice(0, -5));
const CORE = `
import { changeView } from "@codecaros/joinery-core/behaviors/view.js";
import { matchesShortcut, formatShortcut } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { ICON_CREDIT } from "@codecaros/joinery-core/behaviors/icon-paths.js";
import { createTheme, themeCss, withCodeColors, type Theme } from "@codecaros/joinery-core/behaviors/create-theme.js";
import { readTheme, applyTheme } from "@codecaros/joinery-core/behaviors/theme-store.js";
import { enhance } from "@codecaros/joinery-core/behaviors/enhance.js";
import { checkFiles, uploadFile } from "@codecaros/joinery-core/behaviors/upload.js";
import { createAgentBridge } from "@codecaros/joinery-core/behaviors/agent.js";
import { highlightMatches } from "@codecaros/joinery-core/behaviors/highlight-matches.js";
import "@codecaros/joinery-core/behaviors/auto.js";

export const complete = (file: Omit<Theme, "colors"> & { colors: Omit<Theme["colors"], "code-keyword" | "code-string" | "code-literal"> }) => themeCss(withCodeColors(file));
export const credit: string = ICON_CREDIT.trim();
export async function app(list: HTMLElement, files: FileList) {
  await changeView(() => { list.hidden = true; }, { direction: "back" });
  document.addEventListener("keydown", event => { if (matchesShortcut(event, "Mod+K")) list.title = formatShortcut("Mod+K"); });
  const css: string = themeCss(createTheme({ name: "mine", accent: "#336699", corners: "round" }));
  await applyTheme(readTheme({ themes: ["plain", "mine"] }));
  enhance(list).elements.forEach(el => el.joinery?.set("open", true));
  const { accepted, rejected } = checkFiles(files, { accept: "image/*" });
  if (accepted[0]) await uploadFile("/files", accepted[0], { onProgress: percent => percent.toFixed() });
  const [control] = createAgentBridge({ allow: "#settings", confirm: async ask => ask.text !== "" }).snapshot();
  highlightMatches(list, "pasta", { fold: true }).clear();
  // @ts-expect-error no such direction
  changeView(() => {}, { direction: "up" });
  return [css, rejected.map(r => r.reason === "size"), control?.actions.includes("click")];
}
`;
test.each(["typescript", "typescript-5"])("core: an app's usual calls compile with %s", compiler => {
  const cwd = project(`core-${compiler}`, { "app.ts": CORE });
  const tsc = JSON.parse(readFileSync(`${root}node_modules/${compiler}/package.json`, "utf8")).bin.tsc;
  const r = run([`${root}node_modules/${compiler}/${tsc}`], ["-p", cwd]);
  expect(r.out).toBe("");
}, 60_000);

test("Vue: every event a component emits is declared", () => {
  const types = readFileSync(`${root}packages/vue/dist/index.d.ts`, "utf8");
  for (const el of components) {
    const props = types.match(new RegExp(`export type ${el.name}Props[\\s\\S]*?\\n};`))[0];
    const native = (el.events ?? []).filter(e => e.type === "native").map(e => e.name);
    for (const e of vueApi(el.name).events.filter(e => !native.includes(e))) expect(props, `${el.name} ${e}`).toContain(`on${e[0].toUpperCase()}${e.slice(1)}`);
  }
});

test.each(typed)("core: %s.d.ts declares what %s.js exports", name => {
  expect(existsSync(`${behaviors}${name}.js`)).toBe(true);
  const names = (file, pattern) => [...readFileSync(behaviors + file, "utf8").matchAll(pattern)].map(m => m[1]).sort();
  expect(names(`${name}.d.ts`, /^export (?:const|function) (\w+)/gm)).toEqual(names(`${name}.js`, /^export (?:async )?(?:const|function) (\w+)/gm));
});
