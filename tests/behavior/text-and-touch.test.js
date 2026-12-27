// Text at 200 %, targets on touch and with a mouse, and what a hidden BottomBar leaves behind (#223).
// The example HTML in the registry is what every integration renders (parity.test.js), so it is used as is.
import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";
import { asTouch } from "./as-touch.js";
import { placeRange } from "@codecaros/joinery-core/behaviors/range.js";

const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
const html = (name, at = 0) => components.find(c => c.name === name).examples[at].html;
const root = document.documentElement;
const show = markup => { document.body.innerHTML = markup; };
const $ = sel => document.querySelector(sel);
const height = sel => $(sel).getBoundingClientRect().height;
beforeAll(() => document.body.classList.add("jn-root"));
afterEach(async () => { root.style.removeProperty("font-size"); show(""); await page.viewport(414, 896); });

describe("Text at 200 % on a phone", () => {
  test("every example fits 390 px", async () => {
    await page.viewport(390, 800);
    root.style.fontSize = "200%";
    const wide = [];
    for (const el of components) for (const ex of el.examples) {
      show(ex.html);
      if (root.scrollWidth > 390) wide.push(`${el.name}: ${ex.name} (${root.scrollWidth})`);
    }
    expect(wide).toEqual([]);
  });

  test("a select with a width hint fits too", async () => {
    await page.viewport(390, 800);
    root.style.fontSize = "200%";
    show('<div class="jn-field jn-field--m"><label class="jn-field__label">City</label><select class="jn-field__control jn-select"><option>a</option></select></div>');
    expect(root.scrollWidth).toBeLessThanOrEqual(390);
  });

  // Boxes that hold text grow with it. Timeline labels are cut sideways on purpose, so only the height counts.
  test.each([
    ["Timeline", ".jn-timeline__block"],
    ["Avatar", ".jn-avatar"],
    ["Calendar", ".jn-calendar__day"],
  ])("%s: no text is cut at the bottom", (name, sel) => {
    root.style.fontSize = "200%";
    for (let i = 0; i < components.find(c => c.name === name).examples.length; i++) {
      show(html(name, i));
      for (const box of document.querySelectorAll(sel)) expect(box.scrollHeight, box.outerHTML.slice(0, 80)).toBeLessThanOrEqual(box.clientHeight + 1);
    }
  });

  test("small avatar initials fit their box", () => {
    root.style.fontSize = "200%";
    show('<span class="jn-avatar jn-avatar--s"><span class="jn-avatar__initials">GH</span></span>');
    expect($(".jn-avatar").scrollWidth).toBeLessThanOrEqual($(".jn-avatar").clientWidth);
  });
});

const TARGETS = [
  ["Checkbox", ".jn-check__label"],
  ["RadioGroup", ".jn-radios__label"],
  ["CheckboxGroup", ".jn-check__label"],
  ["ListRow", ".jn-row__link"],
  ["ErrorSummary", ".jn-error-summary__link"],
  ["Stepper", ".jn-stepper__link"],
  ["Breadcrumbs", ".jn-crumbs__link"],
  ["Button", ".jn-button--small"],
  ["FilterChips", ".jn-chip"],
  ["Combobox", ".jn-combobox__chip"],
  ["ActiveFilters", ".jn-chip__remove"],
  ["TreeView", ".jn-tree--compact .jn-tree__label"],
  ["SegmentedControl", ".jn-segmented__option"],
  ["Table", ".jn-table__sort"],
  ["RangeSlider", ".jn-range__track"],
];
const withTarget = (name, sel) => components.find(c => c.name === name).examples.find(ex => ex.html.includes(sel.slice(1).split(" ")[0])).html;

describe("Target size", () => {
  test.each(TARGETS)("%s: at least 24 px with a mouse", async (name, sel) => {
    await page.viewport(1000, 800);
    show(withTarget(name, sel));
    expect(height(sel)).toBeGreaterThanOrEqual(23.9);
  });

  test.each(TARGETS)("%s: at least 44 px on touch", async (name, sel) => {
    await page.viewport(1000, 800);
    const off = asTouch();
    try {
      show(withTarget(name, sel));
      expect(height(sel)).toBeGreaterThanOrEqual(43.9);
    } finally { off(); }
  });
});

describe("On touch", () => {
  test("the divider of SplitPanels is 44 px wide", async () => {
    await page.viewport(1000, 800);
    const off = asTouch();
    try {
      show(html("SplitPanels"));
      expect($(".jn-split__separator").getBoundingClientRect().width).toBeGreaterThanOrEqual(43.9);
      for (const arrow of document.querySelectorAll(".jn-split__step")) {
        const r = arrow.getBoundingClientRect();
        expect([r.width, r.height]).toEqual([44, 44]);
      }
      show(withTarget("ActiveFilters", ".jn-chip__remove"));
      expect($(".jn-chip__remove").getBoundingClientRect().width).toBeGreaterThanOrEqual(43.9);
    } finally { off(); }
  });

  // The clear border of one 44 px thumb must not cover the visible 24 px dot of the other.
  test.each([[20, 36], [20, 40], [150, 166], [0, 18], [182, 200]].flatMap(v => [[...v, "ltr"], [...v, "rtl"]]))(
    "RangeSlider at %i and %i (%s): a finger on a dot reaches that dot", async (low, high, dir) => {
      await page.viewport(1000, 800);
      const off = asTouch();
      try {
        const input = (name, value) => `<input class="jn-range__input" type="range" min="0" max="200" value="${value}" aria-label="${name}">`;
        show(`<div dir="${dir}" style="width:300px"><div class="jn-range"><div class="jn-range__track">${input("low", low)}${input("high", high)}</div></div></div>`);
        placeRange($(".jn-range__track"));
        const box = $(".jn-range__track").getBoundingClientRect();
        for (const [name, value] of [["low", low], ["high", high]]) {
          const share = dir === "rtl" ? 1 - value / 200 : value / 200;
          const x = box.left + 22 + share * (box.width - 44);
          expect(document.elementFromPoint(x, box.top + box.height / 2).getAttribute("aria-label")).toBe(name);
        }
      } finally { off(); }
    });
});

describe("BottomBar with .jn-compact-only", () => {
  const bar = '<nav class="jn-bar jn-compact-only" aria-label="Main"><ul class="jn-bar__list"><li><a class="jn-bar__item" href="#a">A</a></li></ul></nav>';
  const room = () => getComputedStyle(root).getPropertyValue("--jn-bar-room");

  test("keeps room in compact windows only", async () => {
    await page.viewport(400, 800);
    show(bar);
    expect(room()).not.toBe("");
    await page.viewport(1000, 800);
    expect(room()).toBe("");
    expect(getComputedStyle(root).scrollPaddingBottom).toBe("auto");
  });

  test("a bar shown at every width keeps its room", async () => {
    await page.viewport(1000, 800);
    show(bar.replace(" jn-compact-only", ""));
    expect(room()).not.toBe("");
  });
});

describe("Base and typography", () => {
  test("no heading is smaller than the body text", () => {
    show("<h5>Five</h5><h6>Six</h6>");
    for (const h of document.querySelectorAll("h5, h6")) expect(parseFloat(getComputedStyle(h).fontSize)).toBeGreaterThanOrEqual(16);
  });

  test("hidden=\"until-found\" stays findable", () => {
    show('<div hidden="until-found">needle</div>');
    expect(getComputedStyle($("div")).display).not.toBe("none");
  });

  test("running text stays under 80 characters a line", async () => {
    await page.viewport(1200, 800);
    const sentence = "The system sans at four sizes in rem and four weights. Hierarchy comes from weight and size, not from a second typeface, and text survives zoom. ";
    show(`<div class="jn-prose"><p>${sentence.repeat(6)}</p></div>`);
    const node = $("p").firstChild, range = document.createRange(), lines = new Map();
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1);
      const top = Math.round(range.getBoundingClientRect().top);
      lines.set(top, (lines.get(top) ?? 0) + 1);
    }
    const full = [...lines.values()].slice(0, -1);
    expect(full.reduce((a, b) => a + b, 0) / full.length).toBeLessThanOrEqual(80);
  });
});

test.each([["left to right", "ltr", 16], ["right to left", "rtl", 16], ["large", "ltr", 30]])("a quotation mark that opens a .jn-quote hangs outside the edge, %s", (name, dir, size) => {
  show(`<blockquote dir="${dir}" style="margin:0;padding-inline:1rem;font-size:${size}px"><p class="jn-quote" style="font-size:inherit">“${"The first letters of these lines stand below each other. ".repeat(4)}<span style="display:inline-block">tag</span></p></blockquote>`);
  const p = document.querySelector(".jn-quote"), text = p.firstChild, range = document.createRange(), tag = p.querySelector("span");
  if (dir === "rtl") text.data = text.data.replace(/^“.*$/s, "“" + "שלום עולם וכל מה שיש בו ".repeat(12));
  range.setStart(text, 1); range.setEnd(text, 2); // the first letter after the mark
  const side = dir === "rtl" ? "right" : "left";
  const letter = range.getBoundingClientRect()[side], edge = p.getBoundingClientRect()[side];
  // -0.4em stands for marks of 0.33 to 0.52em, depending on the font: within 0.15em of the edge.
  expect(Math.abs(letter - edge)).toBeLessThan(0.15 * size);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  expect(getComputedStyle(tag).textIndent).toBe("0px"); // a tag inside keeps its own text in place
});
