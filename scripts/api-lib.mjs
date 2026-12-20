// Reads the public API of each implementation from its source: props with their defaults and the
// events it reports. Used by tests/api.test.js to compare React, Vue, Svelte and Jinja with each other
// and with the registry. A small parser for the shapes joinery uses, not a general JavaScript parser.
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Splits a list at top-level commas (outside brackets, braces, parentheses and strings).
export function splitTop(text) {
  const out = []; let depth = 0, quote = null, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if (c === "," && depth === 0) { out.push(text.slice(start, i)); start = i + 1; }
  }
  out.push(text.slice(start));
  return out.map(s => s.trim()).filter(Boolean);
}

// The text between the bracket at `open` and its partner.
function enclosed(text, open) {
  const pairs = { "(": ")", "{": "}", "[": "]" };
  let depth = 0, quote = null;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === text[open]) depth++;
    else if (c === pairs[text[open]] && --depth === 0) return text.slice(open + 1, i);
  }
  throw new Error("unbalanced brackets");
}

// One spelling for a default in every language: JSON-like, with undefined for "no default".
export function normalizeDefault(value) {
  if (value === undefined) return undefined;
  let v = value.trim().replace(/^\(\)\s*=>\s*/, "");
  if (v === "$bindable()" || v === "undefined" || v === "none" || v === "None" || v === "null") return undefined;
  const bindable = v.match(/^\$bindable\(([\s\S]*)\)$/);
  if (bindable) v = bindable[1].trim();
  if (v === "True") v = "true";
  if (v === "False") v = "false";
  // Single-quoted strings become double-quoted; spacing is tidied outside strings only.
  return v.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((part, i) => {
    if (i % 2) return part.startsWith("'") && !part.includes('"') ? `"${part.slice(1, -1)}"` : part;
    return part.replace(/\s+/g, " ").replace(/([{\[,])\s/g, "$1").replace(/\s([}\]])/g, "$1");
  }).join("");
}

function destructured(list) {
  const props = {};
  for (const item of splitTop(list)) {
    if (item.startsWith("...")) continue;
    const m = item.match(/^([A-Za-z_$][\w$]*)(?:\s*:\s*[A-Za-z_$][\w$]*)?(?:\s*=\s*([\s\S]+))?$/);
    if (!m) throw new Error(`cannot read the prop "${item}"`);
    props[m[1]] = normalizeDefault(m[2]);
  }
  return props;
}

export function reactApi(name) {
  const src = read(`packages/react/src/${name}.jsx`);
  const at = src.search(new RegExp(`export function ${name}\\s*\\(\\s*\\{`));
  if (at < 0) return null;
  const props = destructured(enclosed(src, src.indexOf("{", at)));
  const events = Object.keys(props).filter(p => /^on[A-Z]/.test(p)).map(p => p[2].toLowerCase() + p.slice(3));
  for (const e of events) delete props[`on${e[0].toUpperCase()}${e.slice(1)}`];
  return { props, events };
}

export function svelteApi(name) {
  const src = read(`packages/svelte/src/${name}.svelte`);
  const m = src.match(/let\s*\{/);
  if (!m) return { props: {}, events: [] };
  const props = destructured(enclosed(src, m.index + m[0].length - 1));
  // Svelte 5 callback props are lower case: onchange, onclose.
  const events = Object.keys(props).filter(p => /^on[a-z]/.test(p)).map(p => p.slice(2));
  for (const e of events) delete props[`on${e}`];
  delete props.children; delete props.class;
  return { props, events };
}

export function vueApi(name) {
  const src = read(`packages/vue/src/${name}.vue`);
  const props = {};
  const m = src.match(/defineProps\(\s*\{/);
  if (m) {
    for (const item of splitTop(enclosed(src, m.index + m[0].length - 1))) {
      const pm = item.match(/^["']?([\w$-]+)["']?\s*:\s*([\s\S]+)$/);
      if (!pm) throw new Error(`${name}.vue: cannot read the prop "${item}"`);
      const def = pm[2].trim();
      if (def.startsWith("{")) {
        const inner = Object.fromEntries(splitTop(enclosed(def, 0)).map(e => {
          const k = e.indexOf(":");
          return [e.slice(0, k).trim(), e.slice(k + 1).trim()];
        }));
        props[pm[1]] = inner.default !== undefined ? normalizeDefault(inner.default) : inner.type === "Boolean" ? "false" : undefined;
      } else props[pm[1]] = def === "Boolean" ? "false" : undefined;
    }
  }
  // A named slot takes the place of a prop that holds markup (actions, logo).
  for (const slot of src.matchAll(/<slot\s+name="([\w-]+)"/g)) if (!(slot[1] in props)) props[slot[1]] = undefined;
  const em = src.match(/defineEmits\(\s*\[([^\]]*)\]/);
  const events = em ? [...em[1].matchAll(/["']([\w:-]+)["']/g)].map(x => x[1]) : [];
  return { props, events };
}

export function jinjaApi(id, name) {
  const src = read(`packages/python/src/joinery/templates/joinery/${id}.jinja`);
  const m = src.match(new RegExp(`macro ${name}\\(`));
  if (!m) return null;
  const props = {};
  for (const item of splitTop(enclosed(src, m.index + m[0].length - 1))) {
    const [k, ...rest] = item.split("=");
    props[k.trim()] = rest.length ? normalizeDefault(rest.join("=")) : undefined;
  }
  delete props.class_;
  return { props };
}

// joinery:<event> names that enhance.js can send.
export function enhanceEvents() {
  const src = read("packages/core/behaviors/enhance.js");
  return new Set([...src.matchAll(/emit\([^,]+,\s*([^,)]+)/g)].flatMap(m => [...m[1].matchAll(/"([\w-]+)"/g)].map(x => x[1])));
}

// Exported constants of the core behaviors, so a default written as UNDO_DURATION compares as 6000.
export function coreConstants() {
  const out = {};
  for (const file of ["countdown", "theme-store", "tooltip", "copy", "hold"]) {
    let src = "";
    try { src = read(`packages/core/behaviors/${file}.js`); } catch { continue; }
    for (const m of src.matchAll(/export const ([A-Z_]+) = ([^;\n]+);/g)) out[m[1]] = normalizeDefault(m[2]);
  }
  return out;
}
