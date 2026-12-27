// TypeScript declarations of the React, Vue and Svelte packages, written from the registry: props with their
// types, required props, events with what they carry, slots or snippets, and the native attributes of the
// element that receives the others. build-packages.mjs writes them to each package's dist/index.d.ts;
// tests/react-types.test.js and tests/vue-svelte-types.test.js compile every example against them.
//
// The types in the registry are written for people and for this file:
//   string, number, boolean, null, "a" | "b", T[], [T, T], Record<string, number>, object, File
//   content                 what a component can show: text or elements (a slot in Vue, a snippet in Svelte)
//   text                    words; in React also elements, because the component only shows them
//   icon                    the name of an icon, or an element
//   { a, b?, c: number }    an object; a field without a type is a string, ? marks an optional one
//   same                    inside an item: the item's own type (a tree)
//   (item) => content       a function that gets one entry of the list prop of that name
//   Card props              the props of another component
//   native                  (events) the browser's own event
import { readFileSync } from "node:fs";
import { splitTop, svelteApi, vueApi } from "./api-lib.mjs";

const cap = s => s[0].toUpperCase() + s.slice(1);

/** Turns one registry type into TypeScript. ctx: { self, component, fail, input, fw }; input marks lists as readonly. */
export function toTs(type, ctx) {
  const t = type.trim();
  const again = x => toTs(x, ctx);
  const union = splitUnion(t);
  if (union.length > 1) return union.map(again).join(" | ");
  const fn = t.match(/^\((\w+)\) => (.+)$/);
  if (fn) return (ctx.fw ?? REACT).fn(fn[1], `${ctx.component}${cap(fn[1])}`);
  if (t.endsWith("[]")) {
    const of = again(t.slice(0, -2));
    return `${ctx.input ? "readonly " : ""}${/[|\s]/.test(of) && !/^(\{[^{}]*\}|\([^()]*\))$/.test(of) ? `(${of})` : of}[]`;
  }
  if (t.startsWith("(") && t.endsWith(")")) return `(${again(t.slice(1, -1))})`;
  if (t.startsWith("[") && t.endsWith("]")) return `${ctx.input ? "readonly " : ""}[${splitTop(t.slice(1, -1)).map(again).join(", ")}]`;
  if (t.startsWith("{") && t.endsWith("}")) {
    return `{ ${splitTop(t.slice(1, -1)).map(field => {
      const m = field.match(/^(\w+)(\?)?(?:\s*:\s*([\s\S]+))?$/);
      if (!m) return ctx.fail(`cannot read the field "${field}"`);
      return `${m[1]}${m[2] ?? ""}: ${again(m[3] ?? "string")}`;
    }).join("; ")} }`;
  }
  const props = t.match(/^(\w+) props$/);
  if (props) return `${props[1]}Props`;
  if (["content", "text", "icon"].includes(t)) return (ctx.fw ?? REACT)[t];
  if (t === "same") return ctx.self ?? ctx.fail(`"same" outside a list of items`);
  if (/^("[^"]*"|string|number|boolean|null|true|false|object|File|\d+|Record<string, number>)$/.test(t)) return t;
  return ctx.fail(`unknown type "${t}"`);
}

// Splits at "|" outside brackets and strings.
function splitUnion(text) {
  const out = []; let depth = 0, quoted = false, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') quoted = !quoted;
    else if (quoted) continue;
    else if ("([{<".includes(c)) depth++;
    else if (")]}".includes(c) || (c === ">" && text[i - 1] !== "=")) depth--;
    else if (c === "|" && depth === 0) { out.push(text.slice(start, i)); start = i + 1; }
  }
  out.push(text.slice(start));
  return out;
}

const doc = (text, pad = "  ") => `${pad}/** ${text.replace(/\*\//g, "* /")} */`;
const propName = p => (/^children\b/.test(p.name) ? "children" : p.name);
const entryName = (component, prop) => `${component}${cap(prop.endsWith("s") ? prop.slice(0, -1) : `${prop}Item`)}`;

// The element that receives the other attributes, as the examples render it.
function nativeTag(el) {
  for (const ex of el.examples) {
    for (const [, tag, attributes] of ex.html.matchAll(/<([a-z][a-z0-9]*)([^>]*)>/g)) {
      if (attributes.match(/class="([^"]*)"/)?.[1].split(" ").includes(el.attributes)) return tag;
    }
  }
  throw new Error(`${el.id}: no example shows .${el.attributes}`);
}
// What differs between the three: the types of what a component shows, and of the attributes of an element.
const REACT = {
  content: "ReactNode", text: "ReactNode", icon: "ReactNode",
  fn: (arg, entry) => `(${arg}: ${entry}) => ReactNode`,
  native: tag => `ComponentPropsWithoutRef<"${tag}">`,
};
const VUE = {
  content: "string", text: "string", icon: "VueIcon",
  fn: (arg, entry) => `(scope: { ${arg}: ${entry} }) => unknown`, // a scoped slot
  native: tag => `IntrinsicElementAttributes["${tag}"]`,
};
const SVELTE = {
  content: "Snippet", text: "string", icon: "string | Snippet",
  fn: (arg, entry) => `Snippet<[${entry}]>`,
  native: tag => `SvelteHTMLElements["${tag}"]`,
};

// Where one prop decides the type of others, the component takes a type parameter. TypeScript finds it from
// the props, so an app never writes it.
const SPECIAL = {
  // One thumb or two: change carries the shape of value.
  RangeSlider: { param: "V extends number | readonly [number, number]", fallback: "number",
    props: { value: "V" }, events: { change: "V extends readonly unknown[] ? [number, number] : number" } },
  // multiple decides between one value and a list.
  Combobox: { param: "M extends boolean", fallback: "false",
    props: { multiple: "M", value: "M extends true ? readonly string[] : string" }, events: { change: "M extends true ? string[] : string" } },
  // multiline makes it a textarea.
  TextField: { param: "M extends boolean", fallback: "false", props: { multiline: "M" }, events: {},
    native: (fw, omitted) => `(M extends true ? Omit<${fw.native("textarea")}, ${omitted}> : Omit<${fw.native("input")}, ${omitted}>)` },
};

// A choice from a list: value and change have the type of the options' values, so state typed as
// "list" | "grid" fits. Returns the options prop, or null.
function optionsOf(el, value, change) {
  const base = value?.type.replace(/\[\]$/, "");
  if (!change || !value || change.type !== value.type || !["string", "string | number"].includes(base)) return null;
  const options = el.props.find(p => /^[({][\s\S]*\]$/.test(p.type) && new RegExp(`^\\(?\\{ value${base === "string" ? "," : ": string \\| number,"}`).test(p.type));
  return options ? { options, base } : null;
}

// What a component takes, in one framework's types: the types of its list entries, its type parameter
// (generic with a fallback for the component, wide for the props type on its own, args to pass it on), its
// props and its events.
function describe(el, fw) {
  const fail = message => { throw new Error(`${el.id}: ${message}`); };
  const types = [];
  const events = el.events ?? [];
  const value = el.props.find(p => p.name === (el.model ?? "value"));
  const special = SPECIAL[el.name];
  const choice = special ? null : optionsOf(el, value, events.find(e => e.name === "change"));
  const param = special?.param ?? (choice && `V extends ${choice.base}`);
  const fallback = special?.fallback ?? choice?.base;
  const generic = param ? `<${param} = ${fallback}>` : "";
  const asV = (ts, v = "V") => ts.replace(choice.base, v);
  const props = el.props.map(p => {
    const name = propName(p);
    let type = toTs(p.type, { component: el.name, self: "", fail, input: true, fw });
    if (special?.props[name]) type = special.props[name];
    else if (choice && p === value) type = asV(type);
    else if (/^(\{[\s\S]*\}|\([\s\S]*\))\[\]$/.test(p.type)) {
      const entry = entryName(el.name, name), typed = choice?.options === p;
      let shape = toTs(p.type.slice(0, -2), { component: el.name, self: typed ? `${entry}<V>` : entry, fail, input: true, fw });
      if (typed) shape = shape.replaceAll(`value: ${choice.base};`, "value: V;");
      types.push(`export type ${entry}${typed ? generic : ""} = ${shape};`);
      type = `readonly ${entry}${typed ? "<V>" : ""}[]`;
    } else if (choice && p.type.includes("=>")) type = type.replace(entryName(el.name, propName(choice.options)), m => `${m}<V>`);
    return { name, type, source: p };
  });
  const reports = events.filter(e => e.type !== "native").map(e => {
    let type = e.type && toTs(e.type, { component: el.name, fail, fw });
    if (special?.events[e.name]) type = special.events[e.name];
    // NoInfer: TypeScript 5 would otherwise read V out of a state setter and give up.
    else if (choice && e.name === "change") type = asV(type, "NoInfer<V>");
    return { name: e.name, type: `(${type ? `value: ${type}` : ""}) => void`, carries: type, description: e.description };
  });
  return {
    types, props, events: reports, generic, args: param ? `<${param[0]}>` : "",
    // On its own the props type covers every shape; the component falls back to the plain one.
    wide: param ? `<${param} = ${param.split(" extends ")[1]}>` : "",
    native: own => {
      const omitted = [...new Set(own)].map(n => `"${n}"`).join(" | ");
      if (!omitted) return fw.native(nativeTag(el));
      return special?.native?.(fw, omitted) ?? `Omit<${fw.native(nativeTag(el))}, ${omitted}>`;
    },
  };
}
const member = ({ name, type, source, description = source.description }, optional = !source?.required) =>
  `${doc(description)}\n  ${/^\w+$/.test(name) ? name : `"${name}"`}${optional ? "?" : ""}: ${type};`;

function declareReact(el) {
  const d = describe(el, REACT);
  const members = [...d.props, ...d.events.map(e => ({ ...e, name: `on${cap(e.name)}` }))];
  return [
    ...d.types,
    `export type ${el.name}Props${d.wide} = ${d.native([...members.map(m => m.name), "children", "dangerouslySetInnerHTML"])} & {`,
    ...members.map(m => member(m)),
    "};",
    doc(el.summary, ""),
    `export function ${el.name}${d.generic}(props: ${el.name}Props${d.args}): ReactElement | null;`,
  ].join("\n");
}

// Vue: content and functions are slots; v-model is modelValue; an icon prop has a slot of the same name too.
function declareVue(el) {
  const d = describe(el, VUE), api = vueApi(el.name), model = el.model ?? "value";
  const isSlot = p => p.name === "children" || p.source.type === "content" || p.source.type.includes("=>");
  const props = d.props.filter(p => !isSlot(p)).map(p => (p.name === model && "modelValue" in api.props ? { ...p, name: "modelValue" } : p));
  const events = d.events.map(e => ({ ...e, name: e.name === "change" && api.events.includes("update:modelValue") ? "onUpdate:modelValue" : `on${cap(e.name)}` }));
  // The text of a field reports at every key; the registry calls that the native event.
  if (api.events.includes("update:modelValue") && !events.some(e => e.name === "onUpdate:modelValue")) {
    events.push({ name: "onUpdate:modelValue", type: "(value: string) => void", description: "With the new text at every key." });
  }
  const members = [...props, ...events];
  const slots = [
    ...d.props.filter(isSlot).map(p => `${p.name === "children" ? "default" : p.name}?: ${p.type.includes("=>") ? p.type : "() => unknown"}`),
    ...d.props.filter(p => p.source.type === "icon").map(p => `${p.name}?: () => unknown`),
  ];
  return [
    ...d.types,
    `export type ${el.name}Props${d.wide} = ${d.native(members.map(m => m.name))} & {`,
    ...members.map(m => member(m)),
    "};",
    doc(el.summary, ""),
    `export const ${el.name}: { new ${d.generic}(props: ${el.name}Props${d.args}): VueInstance & { $props: ${el.name}Props${d.args}; $slots: { ${slots.join("; ")} } } };`,
  ].join("\n");
}

// Svelte: events are lower-case callbacks, content is a snippet, and bind: works on the bindable props.
function declareSvelte(el) {
  const d = describe(el, SVELTE);
  const members = [...d.props, ...d.events.map(e => ({ ...e, name: `on${e.name.toLowerCase()}` }))];
  const source = readFileSync(new URL(`../packages/svelte/src/${el.name}.svelte`, import.meta.url), "utf8");
  const bindable = [...source.matchAll(/(\w+)(?::\s*\w+)?\s*=\s*\$bindable\(/g)].map(m => `"${m[1]}"`).join(" | ") || '""';
  const props = `${el.name}Props${d.args}`;
  return [
    ...d.types,
    `export type ${el.name}Props${d.wide} = ${d.native([...members.map(m => m.name), "children"])} & {`,
    ...members.map(m => member(m)),
    "};",
    doc(el.summary, ""),
    // The shape svelte-check itself gives a component with a type parameter; Component alone cannot carry one.
    d.generic ? `export const ${el.name}: {
  new ${d.generic}(options: ComponentConstructorOptions<${props}>): SvelteComponent<${props}> & { $$bindings?: ${bindable} };
  ${d.generic}(internal: unknown, props: ${props}): {};
  z_$$bindings?: ${bindable};
};` : `export const ${el.name}: Component<${props}, {}, ${bindable}>;`,
  ].join("\n");
}

const ICONS = `
/** An icon for setIcons(): an icon font's classes, a Font Awesome icon object, your own paths, or stroke paths. */
export type IconSource =
  | string
  | readonly string[]
  | { icon: readonly [number, number, ...unknown[]] }
  | { viewBox?: string; paths: readonly string[]; filled?: boolean };
/** Replaces icons by name, or adds names of your own. Call it once, before the first render (on the server too). */
export function setIcons(icons: Record<string, IconSource>): void;
`;
const HEADS = {
  react: `// Generated from joinery's registry by scripts/component-types.mjs.
import type { ComponentPropsWithoutRef, ComponentType, ReactElement, ReactNode } from "react";
${ICONS}
/** What a link component gets from setLink(): href, and what else belongs on the <a>. */
export type AppLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string };
/** The component that draws every link to a page of the app, such as next/link. null goes back to <a>. */
export function setLink(component: ComponentType<AppLinkProps> | null): void;
`,
  vue: `// Generated from joinery's registry by scripts/component-types.mjs.
import type { Component, ComponentPublicInstance, IntrinsicElementAttributes, VNode } from "vue";
${ICONS}
/** An icon beside a label: the name of an icon, a component, or an element made with h(). */
export type VueIcon = string | Component | VNode;
type VueInstance = Omit<ComponentPublicInstance, "$props" | "$slots">;
/** The component that draws every link to a page of the app; it gets href. null goes back to <a>. */
export function setLink(component: Component | null): void;
`,
  svelte: `// Generated from joinery's registry by scripts/component-types.mjs.
import type { Component, ComponentConstructorOptions, Snippet, SvelteComponent } from "svelte";
import type { SvelteHTMLElements } from "svelte/elements";
${ICONS}`,
};
const FUNCTIONS = ["setIcons", "setLink"];
const file = parts => parts.join("\n\n").replace(/\n{3,}/g, "\n\n") + "\n";

/** The React package's index.d.ts. exports: what dist/index.js exports, so that nothing is left undeclared. */
export function reactTypes(components, exports) {
  const names = new Set(components.map(c => c.name));
  const constants = Object.entries(exports).filter(([name]) => !names.has(name) && !FUNCTIONS.includes(name)).map(([name, v]) => {
    if (typeof v !== "object" || Object.values(v).some(x => typeof x !== "string")) throw new Error(`packages/react: no type for the export ${name}`);
    return `/** The default words of a component; pass other ones as its texts or labels. */\nexport const ${name}: { ${Object.keys(v).map(k => `readonly ${k}: string`).join("; ")} };`;
  });
  return file([HEADS.react, ...components.map(declareReact), ...constants]);
}
/** The Vue package's index.d.ts, as vue-tsc and the Vue editor extension read it. */
export const vueTypes = components => file([HEADS.vue, ...components.map(declareVue)]);
/** The Svelte package's index.d.ts, as svelte-check reads it. */
export const svelteTypes = components => file([HEADS.svelte, ...components.map(declareSvelte)]);
