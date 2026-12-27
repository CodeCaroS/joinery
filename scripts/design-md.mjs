// Writes DESIGN.md (Google Labs format, version alpha) for one theme from the tokens and the registry.
// https://github.com/google-labs-code/design.md/blob/main/docs/spec.md
// Design skills (hallmark, impeccable and others) read a DESIGN.md at the project root before they
// design anything; this file tells them that joinery already decided. Generated, never edited by hand.
import { CORNERS } from "../packages/core/behaviors/create-theme.js";

const COLOR_ROLES = ["paper", "ink", "quiet", "line", "edge", "soft", "raised", "accent", "on-accent",
  "marker", "marker-text", "marker-edge", "error", "ok", "code-keyword", "code-string", "code-literal"];

// Mode-agnostic roles stay at the top of `colors` when light and dark agree; the rest sit under light / dark.
const TYPE_ROLES = {
  display: { size: "xl", weight: "heavy", leading: "tight", use: "Page titles. One per page." },
  headline: { size: "l", weight: "bold", leading: "tight", use: "Section headings." },
  body: { size: "m", weight: "regular", leading: "body", use: "Running text, labels and form controls (never smaller in inputs)." },
  small: { size: "s", weight: "regular", leading: "body", use: "Hints, meta data, table cells in dense tables." },
  label: { size: "m", weight: "bold", leading: "body", use: "Button text and field labels." },
};

const MOTION_ROLES = {
  "state-change": { duration: "fast", use: "Hover, press and toggles." },
  "surface-enter": { duration: "fast", use: "Dialog, Popover and Menu appearing, from scale --jn-motion-enter with opacity 0." },
  "sheet-enter": { duration: "slow", use: "BottomSheet and Drawer sliding in from an edge." },
};

export const VOICE_CHECKS = ["verbose-text", "all-caps", "periods-in-titles"];
// Rules about words, by element id and index in its rules (tests/design-md.test.js checks they are about text).
export const VOICE_RULES = { button: [0], "confirm-dialog": [1, 2], "empty-state": [0, 1, 2] };

const q = v => JSON.stringify(String(v));

/** Tiny YAML writer for nested maps: strings are written as JSON strings (valid YAML), numbers bare. */
function yaml(obj, indent = "") {
  return Object.entries(obj).map(([k, v]) => {
    const key = /^[a-zA-Z][a-zA-Z0-9-]*$/.test(k) ? k : q(k);
    if (v && typeof v === "object") return `${indent}${key}:\n${yaml(v, indent + "  ")}`;
    return `${indent}${key}: ${typeof v === "number" ? v : q(v)}`;
  }).join("\n");
}

const rulesOf = (byId, id) => (byId.get(id)?.rules ?? []).map(r => `- ${r.text}`);

/**
 * @param {object} theme one entry of loadThemes()
 * @param {{elements: object[], byId: Map<string, object>}} reg loadRegistry()
 * @param {object} tree loadTokens()
 * @param {string} version package version
 */
export function designMd(theme, reg, tree, version) {
  const { elements, byId } = reg;
  const c = theme.colors;
  const font = theme.font ?? tree.font.sans;
  const v = (group, key) => { const t = tree[group][key]; return typeof t === "string" ? t : t.$value; };

  const colors = { primary: c.ink[0], tertiary: c.marker[0] }; // the spec requires primary
  const light = {}, dark = {};
  for (const role of COLOR_ROLES) {
    if (!c[role]) continue;
    const [l, d] = c[role];
    if (l === d) colors[role] = l;
    else { light[role] = l; dark[role] = d; }
  }
  colors.light = light;
  colors.dark = dark;

  const typography = Object.fromEntries(Object.entries(TYPE_ROLES).map(([name, r]) => [name, {
    fontFamily: font, fontSize: v("text", r.size), fontWeight: Number(v("weight", r.weight)), lineHeight: Number(v("leading", r.leading)),
  }]));
  const spacing = Object.fromEntries(Object.entries(tree.space).filter(([k]) => !k.startsWith("$")));
  // A theme's corners (#83) replace s, m and l; round stays.
  const rounded = Object.fromEntries(Object.entries(tree.radius).filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => [k, theme.corners && CORNERS[theme.corners][k] ? CORNERS[theme.corners][k] : v]));
  const motion = Object.fromEntries(Object.entries(MOTION_ROLES).map(([name, r]) => [name, {
    duration: v("motion", r.duration), delay: "0ms", timingFunction: v("motion", "ease"),
  }]));
  // Mirrors button.css and text-field.css (light values; the dark ones are the same roles under colors.dark).
  const components = {
    "button-primary": { backgroundColor: "{colors.light.ink}", textColor: "{colors.light.paper}", typography: "{typography.label}", rounded: "{rounded.m}", height: v("size", "target") },
    "button-secondary": { backgroundColor: "{colors.light.paper}", textColor: "{colors.light.ink}", typography: "{typography.label}", rounded: "{rounded.m}", height: v("size", "target") },
    "text-field": { backgroundColor: "{colors.light.paper}", textColor: "{colors.light.ink}", typography: "{typography.body}", rounded: "{rounded.m}", height: v("size", "target") },
    surface: { backgroundColor: "{colors.light.raised}", rounded: "{rounded.l}" },
  };
  // A role that is the same in light and dark lives at the top level, so references must follow it.
  for (const comp of Object.values(components)) {
    for (const [k, ref] of Object.entries(comp)) {
      const m = /^\{colors\.light\.([a-z-]+)\}$/.exec(ref);
      if (m && !(m[1] in light)) comp[k] = `{colors.${m[1]}}`;
    }
  }

  const front = {
    version: "alpha",
    name: theme.name === "plain" ? "joinery" : `joinery ${theme.name}`,
    description: `joinery ${version}, theme ${theme.name}: ${theme.description}`,
  };

  const L = [];
  L.push("---", yaml(front), yaml({ colors }), yaml({ typography }), yaml({ rounded }), yaml({ spacing }), yaml({ motion }), yaml({ components }), "---", "");
  L.push(`<!-- Generated by scripts/build-docs.mjs from tokens/tokens.json, tokens/themes/${theme.file} and the registry. Do not edit. -->`, "");
  L.push(`# ${front.name}`, "");

  L.push("## Overview", "",
    "This project uses joinery, a design system that has already made the visual decisions. Do not invent a palette, a type scale or a component look on top of it: use the joinery components and the `--jn-*` custom properties, and keep the values below. Where something is missing, compose it from existing components and tokens rather than restyling them.", "",
    "joinery serves two modes: **Operate** (apps and tools: forms, tables, lists, settings) and **Read** (documentation and long text). A **Persuade** page, such as a landing page or a campaign, needs its own art direction on top; joinery's restraint is deliberate and will look flat there, so do not stretch it into a marketing page.", "",
    `Theme: **${theme.name}**. ${theme.description} Every color has a light and a dark value; the page switches with \`color-scheme\` and \`light-dark()\`, so one custom property holds both.`, "",
    "Packages: `@codecaros/joinery-react`, `@codecaros/joinery-vue`, `@codecaros/joinery-svelte`, the Jinja macros in `codecaros-joinery` (Python), and `@codecaros/joinery-core` for the CSS (`joinery.css`) and the framework-free behaviors. Docs with live previews: https://codecaros.github.io/joinery/. A machine-readable map of every element, rule and relation is `docs/graph.json` in the repository.", "");

  L.push("## Colors", "",
    `Neutral paper and ink carry almost everything. The marker (${c.marker[0]}) is the highlight: it means attention, and nothing else gets that color.${c.accent[0] !== c.ink[0] ? ` The accent (${c.accent[0]}) fills progress and pressed states.` : ""} Token names map one to one to custom properties: \`colors.light.ink\` and \`colors.dark.ink\` are the two values of \`--jn-color-ink\`.`, "",
    ...COLOR_ROLES.filter(r => c[r]).map(r => `- **${r}** (\`--jn-color-${r}\`, ${c[r][0]} / ${c[r][1]}): ${tree.color[r]?.$description ?? ""}`), "",
    ...rulesOf(byId, "color"), "");

  L.push("## Typography", "",
    `One family: \`${font}\`. No webfont is required, and no serif display face. Sizes are rem so they follow the reader's settings. The roles below map to \`--jn-text-*\`, \`--jn-weight-*\` and \`--jn-leading-*\`.`, "",
    ...Object.entries(TYPE_ROLES).map(([name, r]) => `- **${name}** (\`--jn-text-${r.size}\`, weight ${r.weight}): ${r.use}`), "",
    ...rulesOf(byId, "typography"), "");

  L.push("## Layout", "",
    `Spacing scale ${Object.values(spacing).join(", ")} (\`--jn-space-1\` to \`--jn-space-${Object.keys(spacing).length}\`). Targets are at least ${v("size", "target")} (\`--jn-size-target\`).`, "",
    ...(byId.get("layout")?.breakpoints ?? []).map(b => `- **${b.name}**, ${b.width}: ${b.navigation}`), "",
    ...rulesOf(byId, "layout"), ...rulesOf(byId, "space"), ...rulesOf(byId, "sizing"), "");

  L.push("## Elevation & Depth", "", byId.get("elevation")?.summary ?? "", "", ...rulesOf(byId, "elevation"), "");
  L.push("## Shapes", "", byId.get("radius")?.summary ?? "", "", ...rulesOf(byId, "radius"), "");
  L.push("## Motion & Micro-interaction", "", byId.get("motion")?.summary ?? "", "",
    ...Object.entries(MOTION_ROLES).map(([name, r]) => `- **${name}** (\`--jn-motion-${r.duration}\`): ${r.use}`), "",
    ...rulesOf(byId, "motion"), "");

  // Voice comes from the registry: the rules about words, with the elements they belong to.
  const textChecks = (byId.get("anti-patterns")?.checks ?? []).filter(k => VOICE_CHECKS.includes(k.id));
  L.push("## Voice & Content Strategy", "",
    "Plain, short and specific. These rules come from the registry entries named in brackets.", "",
    ...textChecks.map(k => `- ${k.text}: ${k.reason} (Anti-patterns)`),
    ...Object.entries(VOICE_RULES).flatMap(([id, picks]) => picks.map(i => byId.get(id)?.rules?.[i]).filter(Boolean).map(r => `- ${r.text} (${byId.get(id).name})`)), "");

  const comps = elements.filter(e => e.kind === "component" && e.status !== "planned");
  L.push("## Components", "",
    "Use these instead of writing your own. Each has the same props in React, Vue, Svelte and Jinja; the page in the docs lists anatomy, props, events and accessibility notes. The `components` tokens above are a summary for tools; the CSS in `@codecaros/joinery-core` is the source.", "",
    ...comps.map(e => `- **${e.name}**: ${e.summary}${e.whenToUse ? ` Use: ${e.whenToUse}` : ""}${e.whenNotToUse ? ` Not: ${e.whenNotToUse}` : ""}`), "");
  const patterns = elements.filter(e => e.kind === "pattern" && e.status !== "planned");
  if (patterns.length) L.push("### Patterns", "", "How components are combined and when a technique fits; these are guidance, not components.", "", ...patterns.map(e => `- **${e.name}**: ${e.summary}`), "");

  const choices = elements.filter(e => e.kind === "choice");
  if (choices.length) L.push("### Choosing between similar elements", "", "Find the job first, then the option whose sentence fits.", "",
    ...choices.map(e => `- **${e.name}** (${e.summary}) ${e.options.map(o => `${o.label ?? byId.get(o.element).name}: ${o.choose}`).join(" ")}`), "");

  const pages = elements.filter(e => e.kind === "page");
  if (pages.length) L.push("### Whole pages", "", "Start from one of these instead of an empty file. The code in React, Vue, Svelte and Jinja is on its page in the docs and in `docs/elements/<id>.md`.", "",
    ...pages.map(e => `- **${e.name}** (\`${e.id}\`): ${e.summary}`), "");

  const checks = byId.get("anti-patterns")?.checks ?? [];
  L.push("## Do's and Don'ts", "",
    "- Do use the joinery component for a job before building one; compose new screens from existing components.",
    "- Do keep every color, size, radius and duration a `--jn-*` custom property; a raw value is a bug.",
    "- Do keep the focus ring on everything focusable; style it, never hide it.",
    "- In the joinery repository, `npm run check` tests most of the items below automatically.",
    ...checks.filter(k => k.status === "never").map(k => `- Don't: ${k.text}. ${k.reason}`),
    ...checks.filter(k => k.status === "limited").map(k => `- Only where it earns it: ${k.text}. ${k.reason}`), "");

  return L.join("\n");
}
