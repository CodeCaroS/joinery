// API parity (GUIDELINES, #98): every component has the same props with the same defaults and the same
// events in React, Vue, Svelte and Jinja, and the registry says the same. Read from the sources by
// scripts/api-lib.mjs, so a prop added to one framework only, or a default changed in one place, fails here.
import { describe, expect, test } from "vitest";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { reactApi, vueApi, svelteApi, jinjaApi, enhanceEvents, coreConstants } from "../scripts/api-lib.mjs";

const { elements } = loadRegistry();
const components = elements.filter(e => e.kind === "component");
const constants = coreConstants();
const name = key => key.replace(/_/g, "").toLowerCase();
const IGNORED = new Set(["classname", "class", "children"]);

// Differences that are meant, each with its reason.
const ALLOWED = {
  // The server cannot know the platform or the stored theme, so Jinja is told; the browser finds out.
  apple: "Jinja defaults to non-Apple signs; in the browser undefined means: detect the platform",
  "PasswordField.value": "React forwards value to the input like any attribute; Jinja never writes a password into the page",
  "ConsentBanner.choosing": "Jinja renders the open choice panel; in the frameworks it is internal state",
  "ThemeSwitch.scheme": "Jinja renders the stored choice the browser later reads itself",
  "ThemeSwitch.theme": "Jinja renders the stored choice the browser later reads itself",
  "ThemeSwitch.labels": "an empty object and no labels mean the same",
  "TextField.value": "React passes value through to the input like any other attribute",
  "FilterChips.visible": "Infinity in JavaScript and none in Jinja both mean: show all",
  "Table.rowHeader": "computed from the columns when not given",
  "ThemeSwitch.themes": "the built-in themes; Jinja reads the same list as jn_themes",
  "ActiveFilters.items": "[] and no items render the same empty list",
  "ListRow.progress": "false and no value render no progress line",
  "Checkbox.checked": "false and no value render an unchecked box",
  "ToggleSwitch.checked": "false and no value render a switch that is off",
  "Heatmap.rows": "[] and no rows render the same: no free rows",
  "Heatmap.columns": "[] and no columns render the same: no free columns",
  "Heatmap.values": "an empty object and no values mean the same: every day at level 0",
  "Heatmap.monthNames": "the English names; Jinja reads the same list as jn_month_names",
  "Calendar.marked": "[] and no days marked render the same",
  "Calendar.disabled": "[] and no days disabled render the same",
  "Calendar.monthNames": "the English names; Jinja reads the same list as jn_month_names",
  "Calendar.dayNames": "the English names; Jinja reads the same list as jn_day_names",
  "ToggleGroup.value": "without a value the component holds its own, which starts empty",
  "Heatmap.dayNames": "the English names; Jinja reads the same list as jn_day_names",
};
// Defaults that live in the shared behavior, not in the props.
const ELSEWHERE = { "Tooltip.delay": constants.TOOLTIP_DELAY, "Tooltip.skip": constants.TOOLTIP_SKIP };
const ALLOWED_BY_NAME = Object.fromEntries(Object.entries(ALLOWED).map(([k, v]) => [k.includes(".") ? `${k.split(".")[0]}.${name(k.split(".")[1])}` : name(k), v]));
const allowed = (el, prop) => ALLOWED_BY_NAME[name(prop)] || ALLOWED_BY_NAME[`${el.name}.${name(prop)}`];
const resolve = v => (v !== undefined && v in constants ? constants[v] : v);

function apis(el) {
  const vue = vueApi(el.name);
  if ("modelValue" in vue.props) { vue.props[el.model ?? "value"] = vue.props.modelValue; delete vue.props.modelValue; }
  vue.events = vue.events.map(e => (e === "update:modelValue" ? "change" : e));
  const all = { react: reactApi(el.name), vue, svelte: svelteApi(el.name), jinja: jinjaApi(el.id, el.name) };
  for (const api of Object.values(all)) {
    api.props = Object.fromEntries(Object.entries(api.props).filter(([k]) => !IGNORED.has(name(k))).map(([k, v]) => [name(k), resolve(v)]));
  }
  return all;
}

const enhanced = enhanceEvents();

describe.each(components.map(el => [el.name, el]))("%s", (_, el) => {
  const all = apis(el);

  test("has the same props in every framework", () => {
    const props = new Set(Object.values(all).flatMap(a => Object.keys(a.props)));
    const missing = [...props].flatMap(p => Object.entries(all).filter(([, a]) => !(p in a.props)).map(([fw]) => `${p} in ${fw}`))
      .filter(m => !allowed(el, m.split(" ")[0]));
    expect(missing).toEqual([]);
  });

  test("has the same defaults in every framework", () => {
    const props = new Set(Object.values(all).flatMap(a => Object.keys(a.props)));
    const differ = [...props].filter(p => !allowed(el, p))
      .filter(p => new Set(Object.values(all).filter(a => p in a.props).map(a => String(a.props[p]))).size > 1)
      .map(p => `${p}: ${JSON.stringify(Object.fromEntries(Object.entries(all).map(([fw, a]) => [fw, a.props[p]])))}`);
    expect(differ).toEqual([]);
  });

  test("the registry lists the same props as the code", () => {
    const code = new Set([...Object.keys(all.react.props), ...Object.keys(all.svelte.props)]);
    const documented = new Set((el.props ?? []).filter(p => !/children|slot/.test(p.name)).map(p => name(p.name.split(/[\s/]/)[0])));
    expect([...code].filter(p => !documented.has(p) && !allowed(el, p)), "in the code, not in the registry").toEqual([]);
    expect([...documented].filter(p => !code.has(p) && !allowed(el, p)), "in the registry, not in the code").toEqual([]);
  });

  test("the registry states the same defaults", () => {
    const wrong = [];
    for (const p of el.props ?? []) {
      const key = name(p.name.split(/[\s/]/)[0]);
      const code = all.react.props[key] ?? all.svelte.props[key] ?? ELSEWHERE[`${el.name}.${key}`];
      let doc;
      try { doc = p.default === undefined ? undefined : JSON.stringify(JSON.parse(p.default)); } catch { doc = p.default; } // prose ("all")
      if (doc !== undefined && code !== undefined && doc !== code && !allowed(el, key)) wrong.push(`${p.name}: registry ${doc}, code ${code}`);
      if (doc !== undefined && code === undefined && !allowed(el, key)) wrong.push(`${p.name}: registry ${doc}, but the code states no default`);
    }
    // A plain default in the code (not an empty list or object) is written in the registry too.
    for (const [key, code] of Object.entries(all.react.props)) {
      if (code === undefined || code === "[]" || code === "{}" || allowed(el, key)) continue;
      const p = (el.props ?? []).find(x => name(x.name.split(/[\s/]/)[0]) === key);
      if (p && p.default === undefined) wrong.push(`${p.name}: default ${code} is not in the registry`);
    }
    expect(wrong).toEqual([]);
  });

  test("reports the registry's events in every integration", () => {
    const registry = (el.events ?? []).map(e => e.name).sort();
    if (el.name === "TextField") return; // native input events, forwarded like any attribute
    // PasswordField: the typed value comes as native input events (Vue's v-model is one), toggle is its own.
    const own = events => (el.name === "PasswordField" ? events.filter(e => e !== "change") : events);
    for (const fw of ["react", "vue", "svelte"]) expect(own([...all[fw].events]).sort(), fw).toEqual(registry);
    expect(registry.filter(e => !enhanced.has(e)), "enhance.js").toEqual([]);
  });

  test("declares who holds its state", () => {
    expect(["none", "own", "controlled", "both"]).toContain(el.state);
  });
});
