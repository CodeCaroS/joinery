// Scores one page an agent built with joinery (evals/run.mjs): which components it picked, and what it got wrong.
// Works on the HTML alone; axe and the layout are measured in a browser by run.mjs.
import { readdirSync, readFileSync } from "node:fs";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { violations, vagueLabels, copyPatterns } from "../scripts/check-lib.mjs";

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)')`))?.slice(1).find(v => v !== undefined);

const { elements, byId, tokenByName } = loadRegistry();
const components = elements.filter(e => e.kind === "component");
// A component is told apart by its first part that no other component has (jn-select, jn-sheet). TextField and
// Dialog share all theirs with what extends them: they count when their root stands without one of those.
const owners = new Map();
for (const el of components) for (const p of new Set(el.anatomy.map(a => a.part))) owners.set(p, [...(owners.get(p) ?? []), el.id]);
const mark = new Map(components.map(el => [el.id, el.anatomy.map(a => a.part).filter(p => !p.includes("--")).find(p => owners.get(p).length === 1)]));
const SHARED = { button: "jn-button", disclosure: "jn-disclosure", "text-field": "jn-field__control", dialog: "jn-dialog", toast: "jn-toast--plain", "aspect-ratio": "jn-ratio", separator: "jn-separator" };
const usedIn = (classLists, el) => {
  const part = SHARED[el.id] ?? mark.get(el.id);
  return classLists.some(list => list.includes(part) && (!SHARED[el.id] || !list.some(c => c !== part && [...mark].some(([id, m]) => id !== el.id && m === c))));
};
const examples = elements.flatMap(e => (e.examples ?? []).map(ex => ex.html));
const classLists = html => (html.match(/<[a-zA-Z][^>]*>/g) ?? []).map(t => (attr(t, "class") ?? "").split(/\s+/)).filter(l => l[0]);
const known = new Set([...elements.flatMap(e => (e.anatomy ?? []).map(a => a.part)), ...examples.flatMap(classLists).flat()]);
const cssClasses = new Set();
const css = new URL("../packages/core/css/", import.meta.url);
for (const dir of ["", "components/"]) for (const f of readdirSync(new URL(dir, css)).filter(f => f.endsWith(".css"))) {
  for (const m of readFileSync(new URL(dir + f, css), "utf8").matchAll(/\.(jn-[\w-]+)/g)) cssClasses.add(m[1]);
}
const vars = new Set([...tokenByName.keys(), ...elements.flatMap(e => (e.cssVars ?? []).map(v => v.name)), ...(byId.get("icons")?.glyphs ?? []).map(g => `glyph-${g.name}`)]);

const count = list => [...list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map())].map(([k, n]) => (n > 1 ? `${k} (${n}×)` : k));

const byMark = new Set([...mark.values(), ...Object.values(SHARED)]);
// Parts that come and go: a line between groups, the button for more rows, the cross on a chosen filter.
const OPTIONAL = new Set(["jn-menu__separator", "jn-group__more", "jn-chip__remove"]);
// Per component the parts that each of its instances has in every example.
const fixed = new Map(components.map(el => {
  const pages = examples.map(classLists).filter(l => usedIn(l, el));
  const instances = l => l.filter(x => usedIn([x], el)).length;
  return [el.id, el.anatomy.map(a => a.part).filter(p => !p.includes("--") && !OPTIONAL.has(p) && (owners.get(p).length === 1 || SHARED[el.id])
    && pages.length && pages.every(l => l.flat().filter(c => c === p).length >= instances(l)))];
}));


/** The page as written, the prompt, and the page as rendered: { used, missing, avoided, problems: { kind: [text] } } */
export function score(html, prompt, rendered = html) {
  const body = text => text.replace(/<!--[\s\S]*?-->/g, "").replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, "");
  const source = body(html), markup = body(rendered); // what a script writes is only in the rendered page
  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join("\n");
  const scripts = [...html.matchAll(/<script\b(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join("\n");
  const inlineOf = text => (text.match(/<[a-zA-Z][^>]*>/g) ?? []).map(t => attr(t, "style")).filter(Boolean).join(";\n");
  const tags = markup.match(/<[a-zA-Z][^>]*>/g) ?? [];
  const lists = classLists(markup);
  const classes = lists.flat();
  const used = components.filter(el => usedIn(lists, el)).map(el => el.id);

  const problems = {};
  const add = (kind, list) => { const all = count(list); if (all.length) problems[kind] = [...(problems[kind] ?? []), ...all]; };
  add("invented class", classes.filter(c => c.startsWith("jn-") && !known.has(c) && !cssClasses.has(c)));
  add("unknown token", [...(styles + tags.join(" ") + scripts).matchAll(/var\(\s*--jn-([\w-]+)/g)].map(m => m[1]).filter(n => !vars.has(n)).map(n => `--jn-${n}`));
  add("restyled component", [...styles.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{};]+)\{/g)].map(m => m[1].trim()).filter(s => !s.startsWith("@") && /\.jn-(?!stack|cluster|grid|container|gap|root|prose)[\w-]+[^\s>+~,]*(\s*(,|$))/.test(s)));
  const inline = inlineOf(source);
  // The same through a class of the page's own that sits on a component.
  const onComponent = new Set(lists.filter(l => l.some(c => byMark.has(c))).flat().filter(c => !c.startsWith("jn-")));
  add("restyled component", [...styles.matchAll(/([^{};]+)\{([^{}]*)\}/g)].filter(([, sel, decl]) => sel.split(",").some(q => onComponent.has(q.trim().match(/\.([\w-]+)(?::[\w-]+)?$/)?.[1]))
    && /(?:^|[;\s])(padding|background|color|border|font|box-shadow)[\w-]*\s*:/.test(decl)).map(m => m[1].trim()));
  const own = `x{${inline}}\n${styles}`;
  add("raw color", [...own.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch|oklab)a?\([^)]*\)/gi)].map(m => m[0]));
  add("raw size", [...own.replace(/@media[^{]*/g, "").matchAll(/(?<![\w.#-])(?:margin|padding|gap|font-size|border-radius|(?:row|column)-gap)[\w-]*\s*:\s*([^;}]*)/g)].filter(m => /(?<![\w.])(?!0(px|rem|em)?\b)\d*\.?\d+(px|rem|em)\b/.test(m[1])).map(m => m[0].replace(/\s+/g, " ")));
  for (const el of elements) for (const c of el.checks ?? []) {
    const hit = (kind, text) => violations(c, kind, { name: "page", text }).map(line => text.split("\n")[line - 1]?.trim().slice(0, 80));
    add(`${el.name} ${c.number}: ${c.text}`, [...hit("decl", own), ...hit("css", styles), ...hit("html", source)]);
  }
  const copy = byId.get("copy");
  const text = markup.replace(/<[^>]+>/g, "\n");
  add("copy", copyPatterns(copy).flatMap(({ re, instead }) => { const m = text.match(re); return m ? [`${m[0]} (instead: ${instead})`] : []; }));
  add("vague label", vagueLabels(markup, new Set(copy.checks.find(c => c.id === "vague-labels").labels)).map(v => v.label));
  // Native controls and buttons without their component.
  add("bare control", tags.filter(t => /^<(button|select|textarea|input)\b/i.test(t) && !/\stype=["']?hidden|\shidden\b/.test(t) && !/^<input\b[^>]*\stype=["']?submit/i.test(t) && !/\bjn-/.test(attr(t, "class") ?? "")).map(t => t.slice(0, 80)));
  add("handler on a non-button", tags.filter(t => /^<(div|span|li)\b/i.test(t) && /\sonclick=/.test(t)).map(t => t.slice(0, 80)));
  // A component whose fixed parts are missing: a part that every example with this component has.
  // A table may also be named by a plain <caption> or by a heading (aria-labelledby).
  const named = tags.some(t => /^<caption\b/i.test(t) || (/^<table\b/i.test(t) && attr(t, "aria-labelledby")));
  add("part missing", used.flatMap(id => {
    const instances = lists.filter(l => usedIn([l], byId.get(id))).length;
    return (fixed.get(id) ?? []).filter(p => !(p === "jn-table__caption" && named)).flatMap(p => {
      const n = classes.filter(c => c === p).length;
      return n >= instances ? [] : [`${id}: .${p}${n ? ` on ${n} of ${instances}` : ""}`];
    });
  }));
  // The same action may repeat, for example at the end of a landing page.
  if (/<body\b/i.test(markup) && !classes.includes("jn-root")) problems["no jn-root"] = ["the page has the browser's font and no joinery background"];
  const primary = new Set([...markup.matchAll(/<(button|a)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .filter(m => { const c = (attr(m[0].slice(0, m[0].indexOf(">") + 1), "class") ?? "").split(/\s+/); return c.includes("jn-button") && !c.some(x => /^jn-button--(secondary|quiet|danger)$/.test(x)); })
    .map(m => m[2].replace(/<[^>]+>/g, "").trim()));
  if (primary.size > 1) problems["more than one primary button"] = [[...primary].join(", ")];

  return {
    used,
    missing: prompt.expect.filter(group => !group.some(id => used.includes(id))).map(group => group.join(" or ")),
    avoided: prompt.avoid.filter(id => used.includes(id)),
    problems,
  };
}
