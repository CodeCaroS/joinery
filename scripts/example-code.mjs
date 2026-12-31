// The code the docs show for an example or a whole page, in each framework, from one description of it: a tree of
//   "text" | { c: "Button", props, slots, children, opens } | { tag: "main", attrs, children }
// opens: the id of the dialog a button or a table's rows open; the code gets the state that opens and closes it.
// Lists and objects become constants, and a value the app holds (the registry field "model") becomes state with the
// framework's own binding, so the code works when it is pasted. tests/example-code.test.js runs all of it.
const words = s => String(s).normalize("NFD").replace(/[^A-Za-z0-9]+/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").trim().toLowerCase().split(/\s+/);
const camel = s => words(s).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join("");
const snake = s => words(s).join("_");
const RESERVED = new Set("break case catch class const continue default delete do else enum export extends false finally for from function if import in is let new none not null of pass props raise return state static super switch this true try typeof var void while with yield".split(" "));

const js = (v, indent = "") => {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  const list = Array.isArray(v), next = `${indent}  `;
  const parts = pad => (list ? v.map(x => js(x, pad)) : Object.entries(v).map(([k, x]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${js(x, pad)}`));
  if (!parts(indent).length) return list ? "[]" : "{}";
  const line = list ? `[${parts(indent).join(", ")}]` : `{ ${parts(indent).join(", ")} }`;
  return line.length + indent.length <= 100 && !line.includes("\n") ? line : `${list ? "[" : "{"}\n${next}${parts(next).join(`,\n${next}`)},\n${indent}${list ? "]" : "}"}`;
};
const py = (v, indent = "") => {
  if (v === null || v === undefined) return "none";
  if (typeof v !== "object") return typeof v === "boolean" ? String(v) : JSON.stringify(v);
  const list = Array.isArray(v), next = `${indent}  `;
  const parts = pad => (list ? v.map(x => py(x, pad)) : Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x, pad)}`));
  const [open, close] = list ? "[]" : "{}", line = `${open}${parts(indent).join(", ")}${close}`;
  return line.length + indent.length <= 100 && !line.includes("\n") ? line : `${open}\n${next}${parts(next).join(`,\n${next}`)},\n${indent}${close}`;
};
const pad = text => text.split("\n").map(l => (l ? `  ${l}` : l)).join("\n");
const VOID = new Set(["img", "input", "br", "hr"]);
const REACT_ATTRS = { class: "className", for: "htmlFor", novalidate: "noValidate", tabindex: "tabIndex", autocomplete: "autoComplete", inputmode: "inputMode",
  spellcheck: "spellCheck", enterkeyhint: "enterKeyHint", readonly: "readOnly", maxlength: "maxLength", minlength: "minLength" };
const plain = s => !/["{}<>&\\\n]/.test(s); // can stand in markup as it is
const isObject = v => v !== null && typeof v === "object";

function write(tree, fw, byName) {
  const used = new Set(), names = new Set(), constants = [], states = [], sets = [];
  const opened = new Map(); // the state behind each dialog that a button opens, by the dialog's id
  const nameIt = (text, style = camel) => {
    let base = style(text);
    if (!/^[a-z]/.test(base) || RESERVED.has(base)) base = style(`${text} value`);
    let name = base;
    for (let i = 2; names.has(name); i++) name = `${base}${style === snake ? "_" : ""}${i}`;
    names.add(name);
    return name;
  };
  const constant = (hint, value) => {
    const same = constants.find(c => js(c.value) === js(value) && c.hint === hint);
    if (same) return same.name;
    const name = nameIt(hint);
    constants.push({ name, value, hint });
    return name;
  };
  const isText = n => typeof n === "string";
  // Children: text and what stands beside it stay on one line, blocks get lines of their own.
  const body = nodes => {
    if (!nodes?.length) return "";
    if (nodes.some(isText)) return nodes.map(node).join("");
    return `\n${pad(nodes.map(node).join("\n"))}\n`;
  };
  const markup = (name, attrs, inner, empty) => {
    const line = `<${name}${attrs.map(a => ` ${a}`).join("")}`;
    const open = attrs.length > 1 && (line.length > 100 || line.includes("\n")) ? `<${name}\n${pad(attrs.join("\n"))}\n` : line;
    return empty ? `${open}${open.endsWith("\n") ? "" : " "}/>` : `${open}>${inner}</${name}>`;
  };
  const text = s => {
    if (plain(s)) return s;
    if (fw === "vue") return `{{ ${constant("text", s)} }}`;
    return fw === "jinja" ? `{{ ${JSON.stringify(s)} }}` : `{${JSON.stringify(s)}}`;
  };
  const prop = (owner, k, v) => {
    // A component's own prop keeps its name (PasswordField has an autocomplete).
    const own = byName.get(owner)?.props.some(p => p.name === k);
    const key = fw === "react" && !own ? REACT_ATTRS[k] ?? k : k;
    if (typeof v === "string") return plain(v) ? `${key}="${v}"` : fw === "vue" ? `:${key}="${constant(`${owner} ${k}`, v)}"` : `${key}={${JSON.stringify(v)}}`;
    if (v === true) return key;
    if (typeof v === "number" && fw !== "react" && !byName.has(owner)) return `${key}="${v}"`;
    const value = isObject(v) ? constant(`${owner} ${k}`, v) : String(v);
    return fw === "vue" ? `:${key}="${value}"` : `${key}={${value}}`;
  };
  const bound = (el, props) => {
    const name = nameIt(props.id ?? props.label ?? el.model);
    states.push({ name, value: props[el.model], react: `set${name[0].toUpperCase()}${name.slice(1)}` });
    if (fw === "vue") return [`v-model="${name}"`];
    if (fw === "svelte") return [`bind:${el.model}={${name}}`];
    const set = states.at(-1).react;
    const own = (el.events ?? []).some(e => e.name === "change" && e.type !== "native"); // gives the value itself
    return [`${el.model}={${name}}`, own ? `onChange={${set}}` : `onChange={event => ${set}(event.target.value)}`];
  };
  // The state of a dialog: a button sets it, and every way the dialog reports its end takes it back.
  const openState = id => {
    if (!opened.has(id)) {
      const name = nameIt(`${id} open`);
      opened.set(id, { name, react: `set${name[0].toUpperCase()}${name.slice(1)}` });
      states.push({ value: false, ...opened.get(id) });
    }
    return opened.get(id);
  };
  const setter = (id, event, value) => {
    const s = openState(id);
    if (fw === "react") return `on${event[0].toUpperCase()}${event.slice(1)}={() => ${s.react}(${value})}`;
    return fw === "vue" ? `@${event}="${s.name} = ${value}"` : `on${event}={() => (${s.name} = ${value})}`;
  };
  const component = n => {
    const el = byName.get(n.c), props = n.props ?? {}, slots = Object.entries(n.slots ?? {});
    if (!el) throw new Error(`unknown component ${n.c}`);
    used.add(n.c);
    if (fw === "jinja") {
      if (n.opens) sets.push(n.children ? `{# "${n.children.join("")}" opens the dialog from your script: document.getElementById("${n.opens}").joinery.set("open", true) #}`
        : `{# A row opens the drawer from your script: document.addEventListener("joinery:open", event => { event.preventDefault(); document.getElementById("${n.opens}").joinery.set("open", true); }) #}`);
      const given = slots.map(([slot, nodes]) => {
        const inner = body(nodes), name = nameIt(`${props.id ?? n.c} ${slot}`, snake);
        sets.push(`{% set ${name} %}${inner}{% endset %}`);
        return `${slot}=${name}`;
      });
      const entries = Object.entries(props);
      const extra = Object.fromEntries(entries.filter(([k]) => !/^\w+$/.test(k)));
      const args = [...entries.filter(([k]) => /^\w+$/.test(k)).map(([k, v]) => {
        if (!isObject(v)) return `${k === "class" ? "class_" : k}=${py(v)}`;
        const line = py(v);
        if (line.length <= 60 && !line.includes("\n")) return `${k}=${line}`;
        const name = nameIt(`${n.c} ${k}`, snake);
        sets.push(`{% set ${name} = ${line} %}`);
        return `${k}=${name}`;
      }), ...given, ...(Object.keys(extra).length ? [`**${py(extra)}`] : [])];
      const one = `${n.c}(${args.join(", ")})`;
      const call = one.length > 100 ? `${n.c}(\n  ${args.join(",\n  ")}\n)` : one;
      return n.children?.length ? `{% call ${call} %}${body(n.children)}{% endcall %}` : `{{ ${call} }}`;
    }
    const stateful = el.model && el.model in props;
    const attrs = Object.entries(props).flatMap(([k, v]) => (stateful && k === el.model ? bound(el, props) : [prop(n.c, k, v)]));
    if (n.opens) attrs.push(setter(n.opens, el.events?.some(e => e.name === "open") ? "open" : "click", true));
    if (targets.has(props.id)) attrs.push(fw === "vue" ? `:open="${openState(props.id).name}"` : `open={${openState(props.id).name}}`, ...el.events.map(e => setter(props.id, e.name, false)));
    let inner = body(n.children);
    if (fw === "react") attrs.push(...slots.map(([slot, nodes]) => { const c = nodes.length === 1 && !isText(nodes[0]) ? node(nodes[0]) : `<>${body(nodes)}</>`; return c.includes("\n") ? `${slot}={\n${pad(c)}\n}` : `${slot}={${c}}`; }));
    else if (slots.length) {
      const parts = slots.map(([slot, nodes]) => (fw === "vue" ? `<template #${slot}>${body(nodes)}</template>` : `{#snippet ${slot}()}${body(nodes)}{/snippet}`));
      inner = `\n${pad(parts.join("\n"))}\n${n.children?.length ? (inner.startsWith("\n") ? inner.slice(1) : `${pad(inner)}\n`) : ""}`;
    }
    return markup(n.c, attrs, inner, !inner);
  };
  const node = n => {
    if (isText(n)) return text(n);
    if (n.c) return component(n);
    const entries = Object.entries(n.attrs ?? {});
    const attrs = fw === "jinja" ? entries.map(([k, v]) => (v === true ? k : `${k}="${String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`)) : entries.map(([k, v]) => prop(n.tag, k, v));
    return markup(n.tag, attrs, body(n.children), VOID.has(n.tag));
  };

  const findTargets = nodes => nodes.flatMap(n => (isText(n) ? [] : [...(n.opens ? [n.opens] : []), ...findTargets(n.children ?? []), ...Object.values(n.slots ?? {}).flatMap(findTargets)]));
  const targets = new Set(findTargets(tree));
  const code = tree.map(node).join("\n");
  const imports = [...used].sort();
  const from = `import { ${imports.join(", ")} } from "@codecaros/joinery-${fw}";`;
  const wrapped = from.length > 110 ? `import {\n  ${imports.join(", ").replace(/(.{60,90}?,) /g, "$1\n  ")},\n} from "@codecaros/joinery-${fw}";` : from;
  const consts = constants.map(c => `const ${c.name} = ${js(c.value)};`);
  const join = (...parts) => parts.filter(p => p.length).join("\n\n");
  if (fw === "react") {
    const hooks = states.map(s => `const [${s.name}, ${s.react}] = useState(${js(s.value)});`).join("\n");
    const one = tree.length === 1 && !isText(tree[0]) ? code : `<>\n${pad(code)}\n</>`;
    return join([...(states.length ? ['import { useState } from "react";'] : []), wrapped].join("\n"), consts.join("\n"),
      `export default function Example() {\n${hooks ? `${pad(hooks)}\n` : ""}  return (\n${pad(pad(one))}\n  );\n}`);
  }
  if (fw === "vue") {
    return `<script setup>\n${join([...(states.length ? ['import { ref } from "vue";'] : []), wrapped].join("\n"), consts.join("\n"), states.map(s => `const ${s.name} = ref(${js(s.value)});`).join("\n"))}\n</script>\n\n<template>\n${pad(code)}\n</template>`;
  }
  if (fw === "svelte") {
    return `<script>\n${pad(join(wrapped, consts.join("\n"), states.map(s => `let ${s.name} = $state(${js(s.value)});`).join("\n")))}\n</script>\n\n${code}`;
  }
  return join(imports.map(name => `{% from "joinery/${byName.get(name).id}.jinja" import ${name} %}`).join("\n"), sets.join("\n"), code);
}

/** { react, vue, svelte, jinja }: the code of a tree. byName: the registry's components by name. */
export const codeOf = (tree, byName) => Object.fromEntries(["react", "vue", "svelte", "jinja"].map(fw => [fw, write(tree, fw, byName)]));

/** A registry example (props, and text or one child element) as such a tree. */
export function treeOf(el, ex) {
  const child = ex.child && { tag: ex.child.tag, attrs: { ...(ex.child.tag === "button" ? { type: "button" } : {}), ...ex.child.attrs }, children: ex.child.text ? [ex.child.text] : [] };
  return [{ c: el.name, props: ex.props, children: child ? [child] : ex.text ? [ex.text] : [] }];
}

/** The components a tree uses, by name. */
export const usedIn = tree => [...new Set(tree.flatMap(n => (typeof n === "string" ? [] : [...(n.c ? [n.c] : []), ...usedIn(n.children ?? []), ...Object.values(n.slots ?? {}).flatMap(usedIn)])))];
