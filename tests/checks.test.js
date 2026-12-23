// The checks in the foundation files catch what they say they catch (#223): each one is run against samples,
// so a pattern that goes blind fails here instead of passing everything.
import { describe, expect, test } from "vitest";
import { declarations, violations, vagueLabels, copyPatterns, testedProblems } from "../scripts/check-lib.mjs";
import { loadRegistry } from "../scripts/registry-lib.mjs";

const { elements } = loadRegistry();
const byId = new Map(elements.map(e => [e.id, e]));
const check = (element, id) => byId.get(element).checks.find(c => c.id === id);
const caught = (c, kind, text, name = "x") => violations(c, kind, { name, text }).length > 0;

test("declarations() reads whole declarations, whatever the line breaks", () => {
  const css = '@media (x: y) { .a:hover::before { content: "};"; background-image:\n  linear-gradient(\n    red, blue); color: red } }';
  expect(declarations(css)).toEqual([
    { line: 1, text: 'content: "};"' },
    { line: 1, text: "background-image: linear-gradient(red, blue)" },
    { line: 3, text: "color: red" },
  ]);
});

// [foundation, check, kind, caught, left alone]
const SAMPLES = [
  ["security", "html-sinks", "source",
    ["el.innerHTML = x", "el.srcdoc = x", "range.createContextualFragment(x)", "new DOMParser().parseFromString(x, 'text/html')",
      "el.setHTMLUnsafe(x)", "Function(x)()", "new Function(x)", "window.eval (x)", 'setTimeout("go()", 1)', "{{ value|safe }}", "Markup (x)", "{% autoescape False %}"],
    ["el.textContent = x", "const f = function() {}", "setTimeout(go, 1)", "from markupsafe import Markup, escape"]],
  ["security", "style-attributes", "source",
    ["<div style={x}>", '<div :style="x">', "<div style='color:red'>", "<div style:width={w}>", "<div {style}>", "h('div', { style: { width } })",
      'el.setAttribute("style", x)', 'jn_attrs({"style": x})', 'document.createElement("style")'],
    ["el.style.setProperty(name, value)", "el.style.width = x", "const freestyle = 1"]],
  ["security", "style-attributes", "html", ["<div style='a'>", '<div style="a">', "<style>a{}</style>"], ['<div class="style">']],
  ["security", "unsafe-urls", "html",
    ['<a href="javascript:x">', '<a href="data:text/html,x">', '<a href="java&#115;cript:x">', "<a onclick='x()'>", "<a onclick=x()>", "<script>alert(1)</script>", '<a href="javascript: x">'],
    ["<p>Raw data: 3 files</p>", '<a href="/data">Data</a>']],
  ["security", "raw-href", "source",
    ["<a href={item.href}>", "<a href={ href }>", "<a href={a.href}>", "<a class=\"x\" {href}>", '<a href="{href}">', '<a :href="item.href">',
      '<a :href="href">', "<a :href>", '<a href="{{ item.href }}">', '{"class": "x", "href": item.href}', "link.href = x", 'a.setAttribute("href", x)', 'createElement("a", { href: x })', "<a {...item}>", '<AppLink className="x"><a href={href}>', '<AppLink icon={<a href={x}>y</a>} className="a">', 'h("a", { ...attrs, href })'],
    ['<AppLink className="x" href={item.href}>', '<AppLink v-if="href" class="x" :href="href">', "<a href={safeHref(item.href)}>", "<a href={url(n)}>", "<a href={`#${target}`}>", '<a href="#{target}">', '<a :href="url(page - 1)">',
      '<a :href="fieldHref(error.field)">', '<a href="#{{ error.field }}">', '{"href": jn_safe_href(href)}', '{"href": "#" ~ target}', "if (a.href === x)"]],
  ["anti-patterns", "italics", "decl", ["font: italic 1rem/1.4 x", "font-style: oblique", "font-style:italic"], ["font-style: normal", "font: inherit"]],
  ["anti-patterns", "instrument-serif", "decl", ["font-family: Georgia", "font-family: 'Times New Roman'", "font-family: serif", "--jn-font-sans: Playfair Display"],
    ["font-family: Microsoft Sans Serif", "--jn-font-sans: system-ui, sans-serif"]],
  ["anti-patterns", "negative-kerning", "decl", ["letter-spacing: -0.02em", "letter-spacing: calc(-1px)", "letter-spacing: calc(0px - 1px)"],
    ["letter-spacing: 0.02em", "letter-spacing: var(--jn-space-1)"]],
  ["anti-patterns", "squircles", "decl",
    ["border-radius: 50%", "border-top-left-radius: 2rem", "border-start-start-radius: 20px", "border-radius: var(--jn-radius-m) 24px",
      "border-radius: var(--jn-space-8)", "border-radius: 0 24px", "border-radius: var(--jn-radius-round)", "--jn-radius-l: 24px", "corner-shape: squircle"],
    ["border-radius: var(--jn-radius-m)", "border-radius: 0 0 var(--jn-radius-s) var(--jn-radius-s)", "--jn-radius-l: 16px",
      "border-radius: max(0px, calc(var(--jn-radius-m) - 1px)) max(0px, calc(var(--jn-radius-m) - var(--jn-space-1))) 0 0"]],
  ["anti-patterns", "shades-and-opacity", "decl",
    ["opacity: .6", "color: rgb(0 0 0 / .4)", "background: rgba(0,0,0,.2)", "color: #0006", "color: oklch(from var(--jn-color-ink) l c h / 40%)",
      "color: white", "background: tomato", "border-inline-start: 1px solid crimson", "caret-color: red", "background: color-mix(in srgb, var(--jn-color-ink) 10%, transparent)"],
    ["opacity: 0", "opacity: 1", "color: var(--jn-color-ink)", "white-space: nowrap", "mask-image: linear-gradient(#000, transparent)"]],
  ["anti-patterns", "monospace", "decl", ["font-family: ui-mono", "font-family: 'Courier New'", "font: 1em Menlo", "font-family: var(--jn-font-mono)"], ["font-family: var(--jn-font-sans)"]],
  ["anti-patterns", "all-caps", "decl", ["font-variant: all-small-caps", "font-variant-caps: small-caps", "text-transform: uppercase"], ["text-transform: none", "font-variant-numeric: tabular-nums"]],
  ["anti-patterns", "gradient-backgrounds", "decl",
    ["background-image:\n  linear-gradient(red, blue)", "mask: linear-gradient(red, blue); background: repeating-linear-gradient(red, blue)", "--x: conic-gradient(red, blue)"],
    ["mask-image: linear-gradient(red, blue)"]],
  ["anti-patterns", "dithering", "decl", ["background: url(grain.png)", "filter: url(#feTurbulence)", "background: url(noise.svg)"], ["background: url(photo.jpg)"]],
];

describe.each(SAMPLES)("%s check %s (%s)", (element, id, kind, bad, good) => {
  const wrap = text => (kind === "decl" ? `.a { ${text}; }` : text);
  test.each(bad)("catches %j", text => expect(caught(check(element, id), kind, wrap(text))).toBe(true));
  test.each(good)("leaves %j alone", text => expect(caught(check(element, id), kind, wrap(text))).toBe(false));
});

test("an allow entry with lines only allows those lines", () => {
  const c = check("anti-patterns", "shades-and-opacity");
  const mix = "background: color-mix(in srgb, var(--jn-color-error) 22%, transparent)";
  expect(caught(c, "decl", `.a { ${mix}; }`, "components/hold-button.css")).toBe(false);
  expect(caught(c, "decl", `.a { ${mix}; color: #000; }`, "components/hold-button.css")).toBe(true);
});

describe("copy checks", () => {
  const patterns = copyPatterns(byId.get("copy"));
  test.each(["unlocked", "leveraged", "delightfully", "seamlessness", "a game changer", "state of the art", "cutting edge", "[Your Company]", "John  Doe", "Lorem ipsum"])(
    "catches %j", text => expect(patterns.some(p => p.re.test(text))).toBe(true));

  const vague = new Set(byId.get("copy").checks.find(c => c.id === "vague-labels").labels);
  test.each(["<button>OK.</button>", "<button>OK!</button>", "<button>Read more →</button>", "<button>Click&#32;here</button>", "<button>Read  more</button>",
    '<input value="OK" type="submit">', '<input type="submit" value="Submit">', '<button aria-label="OK"><svg></svg></button>', '<a href="/x"><span>here</span></a>'])(
    "names no action: %s", html => expect(vagueLabels(html, vague)).toHaveLength(1));
  test.each(["<button>Submit form</button>", '<button aria-label="Close">OK</button>', '<input type="text" value="ok">', "<button>Go to settings</button>"])(
    "leaves %s alone", html => expect(vagueLabels(html, vague)).toEqual([]));
});

describe("manual checks (registry field tested)", () => {
  const good = { at: "2026-12-22", version: "0.54.0", with: "NVDA 2026.1", browser: "Firefox 147", result: "pass" };
  const problems = (tested, kind = "component") => testedProblems({ kind, tested }, "0.54.0", "2026-12-22");
  test("a complete entry passes", () => expect(problems([good, { ...good, result: "problem", note: "Silent, #12" }])).toEqual([]));
  test.each([
    ["no list", {}], ["no object", [null]], ["a day that does not exist", [{ ...good, at: "2026-02-31" }]], ["the future", [{ ...good, at: "2026-12-23" }]],
    ["a version that is not out", [{ ...good, version: "0.100.0" }]], ["an unknown field", [{ ...good, notes: "x" }]],
    ["a problem without an issue", [{ ...good, result: "problem" }]], ["no browser", [{ ...good, browser: "" }]],
  ])("%s is reported", (name, tested) => expect(problems(tested)).toHaveLength(1));
  test("only components carry it", () => expect(problems([good], "pattern")).toHaveLength(1));
});
