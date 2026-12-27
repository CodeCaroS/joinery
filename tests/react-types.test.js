// The React package's type declarations (#244): every example of the registry compiles against them in strict
// mode, and so do the calls an app makes; wrong ones don't. The React package is a client module (#245).
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { toTs } from "../scripts/component-types.mjs";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as React from "../packages/react/dist/index.js";
import * as Vue from "../packages/vue/dist/index.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const components = loadRegistry().elements.filter(e => e.kind === "component");
// TextField's examples are written with HTML's attribute names; React's types only know its own spelling.
const REACT_NAMES = { autocomplete: "autoComplete", inputmode: "inputMode", spellcheck: "spellCheck", enterkeyhint: "enterKeyHint" };
const props = (el, ex) => Object.fromEntries(Object.entries(ex.props ?? {}).map(([k, v]) => [el.name === "TextField" ? REACT_NAMES[k] ?? k : k, v]));

const APP = `
import { useState, type ChangeEvent, type ReactNode } from "react";
import { ActionBar, AppBar, Button, Card, Checkbox, CheckboxGroup, Combobox, DescriptionList, Dialog, FileUpload, Icon, NumberField, Popover, RadioGroup, RangeSlider, ScrollRow, SegmentedControl, Select, Table, Tabs, TextField, ToggleGroup, TreeView,
  PAGINATION_TEXTS, setIcons, setLink, type AppBarItem, type AppLinkProps, type CardProps } from "@codecaros/joinery-react";

const Link = ({ href, ...rest }: AppLinkProps) => <a {...rest} data-to={href} />;
setLink(Link);
setLink(null);
setIcons({ close: "fa-solid fa-xmark", add: ["M4 12L20 12"], rocket: { viewBox: "0 0 16 16", paths: ["M0 0"], filled: true }, check: { icon: [384, 512, [], "f00c", "M0 0"] } });
const words: string = PAGINATION_TEXTS.next;
const items = [{ href: "/", label: "Home", current: true, iconStart: <Icon name="home" /> }] as const satisfies readonly AppBarItem[];
interface Clip { title: string; length: number }
const clips: Clip[] = [];
const cards: CardProps[] = [{ id: "c", title: "One" }];

export function App({ children }: { children: ReactNode }) {
  const [volume, setVolume] = useState(30);
  const [range, setRange] = useState<[number, number]>([20, 80]);
  const [country, setCountry] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [view, setView] = useState("list");
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [layouts, setLayouts] = useState<("list" | "grid")[]>([]);
  const [either, setEither] = useState<number | [number, number]>(30);
  const [size, setSize] = useState(1);
  const layoutOptions = [{ value: "list", label: "List" }, { value: "grid", label: "Grid" }] as const;
  const [on, setOn] = useState(false);
  return (
    <>
      <AppBar title={words} items={items} data-test="bar">{children}</AppBar>
      <Button type="submit" variant="danger" onClick={event => event.currentTarget.blur()} aria-describedby="x" autoFocus>Save</Button>
      <TextField id="a" label="Email" type="email" autoComplete="email" required value={country} onChange={event => setCountry(event.target.value)} />
      <TextField id="b" label="Note" multiline rows={4} />
      <Checkbox id="c" label="On" checked={on} onChange={setOn} />
      <NumberField id="d" label="Count" value={count} onChange={setCount} />
      <RangeSlider label="Volume" value={volume} onChange={setVolume} />
      <RangeSlider label="Price" value={range} onChange={setRange} />
      <Combobox id="e" label="Country" options={[{ value: "de", label: "Germany" }]} value={country} onChange={setCountry} />
      <Combobox id="f" label="Topics" multiple value={topics} onChange={setTopics} />
      <SegmentedControl label="View" options={[{ value: "list", label: "List" }]} value={view} onChange={setView} />
      <SegmentedControl label="Size" options={[{ value: 1, label: "One" }]} value={size} onChange={v => setSize(v)} />
      <SegmentedControl label="Layout" options={layoutOptions} value={layout} onChange={setLayout} />
      <Select id="o" label="Layout" options={[{ value: "list", label: "List" }, { value: "grid", label: "Grid" }]} value={layout} onChange={setLayout} />
      <RadioGroup id="p" label="Layout" options={layoutOptions} value={layout} onChange={v => setLayout(v)} />
      <Tabs id="q" label="Layout" tabs={layoutOptions} value={layout} onChange={setLayout} panel={tab => tab.value} />
      <TreeView id="r" label="Layout" items={[{ value: "list", label: "List", children: [{ value: "grid", label: "Grid" }] }]} value={layout} onChange={setLayout} />
      <ToggleGroup label="Layouts" items={[{ value: "list", label: "List" }, { separator: true }, { value: "grid", label: "Grid" }]} value={layouts} onChange={setLayouts} />
      <CheckboxGroup id="x" label="Layouts" options={layoutOptions} value={layouts} onChange={setLayouts} scroll />
      <CheckboxGroup id="y" label={<em>Topics</em>} options={[{ value: "a", label: <b>A</b>, hint: "First" }]} value={topics} onChange={v => setTopics(v)} />
      <Checkbox id="z" label={<>200 g <b>flour</b></>} todo />
      <Popover id="aa" label={<><Icon name="settings" />Account</>}>Text</Popover>
      <Card id="ab" title="One" emptyText={<svg aria-hidden="true" />} />
      <DescriptionList layout="line" items={[{ label: "Site", value: <a href="/">Home</a>, href: "/edit", action: "Change" }]} />
      <ActionBar><Button type="submit">Save</Button></ActionBar>
      <RangeSlider label="Either" value={either} onChange={setEither} />
      <RangeSlider label="Volume" value={30} onChange={v => v.toFixed()} />
      <RangeSlider label="Price" value={range} onChange={([low, high]) => setRange([low, high])} />
      <Combobox id="s" label="Any" multiple={on} onChange={v => typeof v === "string" ? v : v.length} />
      <Combobox id="t" label="Country" onChange={v => v.trim()} />
      <TextField id="u" label="Note" multiline onChange={(event: ChangeEvent<HTMLTextAreaElement>) => event.target.rows} />
      <TextField id="v" label="Name" multiline={on} />
      {/* @ts-expect-error string options never report a number */}
      <SegmentedControl label="Size" options={[{ value: "1", label: "One" }]} value="1" onChange={setSize} />
      <Dialog id="g" title="Sure?" open={on} onClose={() => setOn(false)} actions={<Button>Yes</Button>}>Text</Dialog>
      <FileUpload label="Add" onAdd={files => files.map(f => f.name)} files={[{ id: "1", name: "a.mp4", state: "uploading", progress: 3 }]} />
      <Table id="h" caption="Clips" columns={[{ key: "title", label: "Title" }]} rows={clips} onSort={({ key, direction }) => [key, direction === "ascending"]} />
      <Tabs id="i" label="Parts" tabs={[{ value: "a", label: "A" }]} panel={tab => <p>{tab.label}</p>} />
      <Card id="j" title="One"><Icon name="add" /></Card>
      <ScrollRow id="k" title="More" items={cards} />
      {/* @ts-expect-error a title is required */}
      <AppBar />
      {/* @ts-expect-error no such variant */}
      <Button variant="huge">Save</Button>
      {/* @ts-expect-error no such prop */}
      <Card id="l" title="One" colour="red" />
      {/* @ts-expect-error a switch reports a boolean */}
      <Checkbox id="m" label="On" onChange={(value: string) => value} />
      {/* @ts-expect-error one value, not a list, without multiple */}
      <Combobox id="n" label="Country" value={["de"]} />
      {/* @ts-expect-error Icon draws no children */}
      <Icon name="add">Add</Icon>
    </>
  );
}
`;

// Version 5 is what apps have today, and it infers some types differently from version 7.
test.each(["typescript", "typescript-5"])("%s: every example and an app's usual calls compile in strict mode, wrong calls don't", compiler => {
  const dir = `${root}/node_modules/.joinery-types`; // inside node_modules, so that "react" resolves
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  try {
    writeFileSync(`${dir}/examples.ts`, `import type * as J from "@codecaros/joinery-react";\n${components.flatMap(el => el.examples.map((ex, i) =>
      `export const ${el.name}${i}: J.${el.name}Props = ${JSON.stringify(props(el, ex))};`)).join("\n")}\n`);
    writeFileSync(`${dir}/app.tsx`, APP);
    writeFileSync(`${dir}/tsconfig.json`, JSON.stringify({ files: ["examples.ts", "app.tsx"],
      compilerOptions: { strict: true, noEmit: true, jsx: "react-jsx", target: "es2022", module: "esnext", moduleResolution: "bundler", types: [], lib: ["es2022", "dom", "dom.iterable"], skipLibCheck: false } }));
    const tsc = JSON.parse(readFileSync(`${root}/node_modules/${compiler}/package.json`, "utf8")).bin.tsc;
    const run = spawnSync(process.execPath, [`${root}/node_modules/${compiler}/${tsc}`, "-p", dir], { encoding: "utf8" });
    expect(run.stdout + run.stderr).toBe("");
    expect(run.status).toBe(0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}, 60_000);

test.each(components.map(c => [c.name, c]))("%s: the registry marks the props Vue requires", (name, el) => {
  const vue = Object.entries(Vue[name].props ?? {}).filter(([, p]) => p?.required).map(([k]) => k).sort();
  expect(el.props.filter(p => p.required).map(p => p.name).sort()).toEqual(vue);
  expect(el.props.filter(p => p.required && p.default !== undefined)).toEqual([]);
  // An event with a value names its type: React's handler is called with an argument exactly then.
  const code = readFileSync(`${root}/packages/react/src/${name}.jsx`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const e of el.events ?? []) {
    const calls = [...code.matchAll(new RegExp(`\\bon${e.name[0].toUpperCase()}${e.name.slice(1)}\\?\\.\\((\\)?)`, "g"))];
    for (const [, empty] of calls) expect(Boolean(e.type), `${e.name} in the registry`).toBe(!empty);
  }
});

// A prop the registry calls "text" may be an element in React (#251): the component shows it, and puts it in no attribute.
const texts = components.flatMap(el => el.props.filter(p => /(^|: )text\b/.test(p.type)).map(p => [`${el.name} ${p.name}`, el, p]));
test.each(texts)("%s shows an element in React", (name, el, p) => {
  const mark = key => createElement("b", { key }, "shown");
  const ex = el.examples.find(x => x.props?.[p.name] !== undefined) ?? el.examples[0];
  const value = p.type.startsWith("text") ? mark("m")
    : (ex.props[p.name] ?? []).map(item => ({ ...item, ...Object.fromEntries([...p.type.matchAll(/(\w+)\??: text\b/g)].map(m => [m[1], mark(m[1])])) }));
  // A closed Toast draws nothing, and a Card shows its emptyText only without a picture.
  const html = renderToStaticMarkup(createElement(React[el.name], { ...ex.props, open: true, ...(p.name === "emptyText" ? { image: undefined } : {}), [p.name]: value }, ...(el.props.some(x => /^children\b/.test(x.name)) ? [ex.text ?? "x"] : [])));
  expect(html).toContain("<b>shown</b>");
  expect(html).not.toContain("[object Object]");
});

test("a type nobody can read is an error", () => {
  const ctx = { component: "X", fail: m => { throw new Error(m); } };
  expect(toTs("({ value, open?: boolean } | { separator: true })[]", ctx)).toBe("({ value: string; open?: boolean } | { separator: true })[]");
  expect(() => toTs("array", ctx)).toThrow('unknown type "array"');
  expect(() => toTs("{ a: node }", ctx)).toThrow('unknown type "node"');
});

test("the package starts with \"use client\", so that a server component can import from it", () => {
  expect(readFileSync(`${root}/packages/react/dist/index.js`, "utf8")).toMatch(/^"use client";/);
});
