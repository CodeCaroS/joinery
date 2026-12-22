// data-density="compact" (#222): every example smaller or equal, nothing cut or below the target sizes.
import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";
import { asTouch } from "./as-touch.js";

const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
const html = name => components.find(c => c.name === name).examples[0].html;
const root = document.documentElement;
const show = markup => { document.body.innerHTML = markup; };
const box = sel => document.querySelector(sel).getBoundingClientRect();
beforeAll(() => document.body.classList.add("jn-root"));
afterEach(async () => { delete root.dataset.density; show(""); await page.viewport(414, 896); });

const TARGET = ':is(a[href], button, select, summary, [role="slider"], [role="treeitem"] > .jn-tree__label, input:not([type="checkbox"], [type="radio"], [type="hidden"], [type="file"], [type="range"]), textarea)';
// WCAG 2.5.8 excepts links in a sentence and targets with room around them; those are checked by axe (a11y.test.js).
const small = min => [...document.querySelectorAll(TARGET)].filter(t => {
  const r = t.getBoundingClientRect();
  return r.width > 1 && r.height > 1 && getComputedStyle(t).display !== "inline" && (r.height < min || r.width < min);
}).map(t => `${t.className} ${Math.round(t.getBoundingClientRect().width)}x${Math.round(t.getBoundingClientRect().height)}`);
const each = async run => {
  const found = [];
  for (const el of components) for (const ex of el.examples) {
    show(`<div id="box">${ex.html}</div>`);
    for (const d of document.querySelectorAll("dialog")) d.setAttribute("open", "");
    for (const problem of [run()].flat().filter(Boolean)) found.push(`${el.name}, ${ex.name}: ${problem}`);
  }
  return found;
};

describe("Compact", () => {
  test("no example grows, and text keeps its size", async () => {
    await page.viewport(1000, 800);
    let less = 0;
    expect(await each(() => {
      const parts = [...document.body.querySelectorAll("*")];
      const look = () => [Math.round(document.querySelector("#box").getBoundingClientRect().height), parts.map(p => getComputedStyle(p).fontSize).join()];
      const before = look();
      root.dataset.density = "compact";
      const after = look();
      delete root.dataset.density;
      if (after[0] < before[0]) less++;
      const photos = document.querySelector(".jn-grid, .jn-image-grid, [class*=image-grid]"); // the pictures take the room the gaps give up
      return [!photos && after[0] > before[0] && `${before[0]} -> ${after[0]}px high`, after[1] !== before[1] && "another text size"];
    })).toEqual([]);
    expect(less).toBeGreaterThan(components.length);
  });

  test("every example fits 320 px", async () => {
    await page.viewport(320, 800);
    root.dataset.density = "compact";
    expect(await each(() => root.scrollWidth > 320 && `${root.scrollWidth}px wide`)).toEqual([]);
  });

  test("targets stay at least 24 px with a mouse", async () => {
    await page.viewport(1000, 800);
    root.dataset.density = "compact";
    expect(await each(() => small(23.9))).toEqual([]);
  });

  test("on touch, compact targets are as large as normal ones", async () => {
    await page.viewport(1000, 800);
    const off = asTouch();
    try {
      expect(await each(() => {
        const heights = () => [...document.querySelectorAll(TARGET)].map(t => [t.className, t.getBoundingClientRect().height]);
        const before = heights();
        root.dataset.density = "compact";
        const after = heights();
        delete root.dataset.density;
        return after.filter(([, h], i) => h < Math.min(before[i][1], 43.9) - 0.1).map(([name, h]) => `${name} ${h}`);
      })).toEqual([]);
    } finally { off(); }
  });
});

test("the arrows of SplitPanels stay in the window beside a long pane", async () => {
  await page.viewport(1000, 700);
  show(html("SplitPanels").replace("Inbox: 3 new messages", "<p>Message</p>".repeat(100)));
  for (const top of [0, 1500, document.documentElement.scrollHeight]) {
    window.scrollTo(0, top);
    for (const arrow of document.querySelectorAll(".jn-split__step")) {
      const r = arrow.getBoundingClientRect();
      expect(r.top).toBeGreaterThanOrEqual(0);
      expect(r.bottom).toBeLessThanOrEqual(700);
    }
    const [less, more] = [...document.querySelectorAll(".jn-split__step")].map(a => a.getBoundingClientRect());
    expect(more.top - less.bottom).toBeCloseTo(24, 0);
  }
  window.scrollTo(0, 0);
});

test("controls in a row are level", async () => {
  await page.viewport(1000, 800);
  for (const density of ["default", "compact"]) {
    root.dataset.density = density;
    show(["Button", "ChatComposer", "Select", "NumberField", "PasswordField", "ToggleGroup", "Tabs", "Pagination", "Disclosure", "Menu"].map(html).join(""));
    const heights = [".jn-button--primary", ".jn-composer__input", ".jn-select", ".jn-number__step", ".jn-password__input", ".jn-toggle-group button", ".jn-tabs__tab", ".jn-pagination__link", ".jn-disclosure__summary", ".jn-menu__button"].map(sel => [sel, box(sel).height]);
    const target = density === "compact" ? 32 : 44;
    expect(heights.filter(([, h]) => Math.abs(h - target) > 1), density).toEqual([]);
  }
});

describe("Where the attribute goes", () => {
  test("a container inside a page, and back to normal inside it", () => {
    const button = html("Button");
    show(`<i>${button}</i><div data-density="compact"><i>${button}</i><div data-density="default"><i>${button}</i></div></div>`);
    const [normal, compact, back] = [...document.querySelectorAll(".jn-button")].map(b => b.getBoundingClientRect().height);
    expect(compact).toBeLessThan(normal);
    expect(back).toBe(normal);
  });

  test("one form field: the attribute sits on the control, the whole field follows", () => {
    show(html("TextField"));
    const before = box(".jn-field").height;
    document.querySelector(".jn-field__control").dataset.density = "compact";
    expect(box(".jn-field").height).toBeLessThan(before);
    expect(getComputedStyle(document.querySelector(".jn-field")).getPropertyValue("--jn-space-3")).toBe("12px");
  });

  test("a marked day keeps its dot clear of the number", () => {
    root.dataset.density = "compact";
    show(html("Calendar"));
    const day = document.querySelector("[data-marked]"), cell = day.getBoundingClientRect(), dot = getComputedStyle(day, "::after");
    const range = document.createRange(); range.selectNodeContents(day);
    const middle = cell.top + cell.height / 2;
    const top = cell.bottom - parseFloat(dot.bottom) - parseFloat(dot.height);
    expect(top - middle).toBeGreaterThanOrEqual(parseFloat(getComputedStyle(day).fontSize) * 0.36); // half a digit's height
  });
});
