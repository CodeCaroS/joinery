// Layout primitives (#117): stack, cluster, grid and container place their children with gaps from the
// space scale, and the grid collapses to one column on a phone.
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";

let box;
afterEach(async () => { box?.remove(); await page.viewport(414, 896); });
const make = (cls, n = 3) => {
  box = document.createElement("div");
  box.className = cls;
  for (let i = 0; i < n; i++) box.append(Object.assign(document.createElement("p"), { textContent: `Item ${i + 1}` }));
  document.body.append(box);
  return [...box.children].map(c => c.getBoundingClientRect());
};
const space = n => getComputedStyle(document.documentElement).getPropertyValue(`--jn-space-${n}`).trim();

test("a stack puts its children below each other, 16px apart by default", () => {
  const [a, b] = make("jn-stack");
  expect(b.top - a.bottom).toBe(parseFloat(space(3)));
  expect(a.left).toBe(b.left);
});

// The browser centers an open dialog and popover with auto margins; the stack must leave those alone (#243).
test("a dialog and a popover inside a stack open centered", () => {
  make("jn-stack");
  const dialog = Object.assign(document.createElement("dialog"), { className: "jn-dialog", textContent: "Sure?" });
  const popover = Object.assign(document.createElement("div"), { popover: "manual", textContent: "Hint" });
  box.append(dialog, popover);
  dialog.showModal();
  popover.showPopover();
  for (const el of [dialog, popover]) {
    const r = el.getBoundingClientRect();
    expect(Math.abs(r.top - (innerHeight - r.bottom))).toBeLessThan(2);
  }
  expect(getComputedStyle(box.children[1]).marginTop).toBe("0px");
});

test("a gap class picks another step of the scale", () => {
  const [a, b] = make("jn-stack jn-gap-5");
  expect(b.top - a.bottom).toBe(parseFloat(space(5)));
});

test("a cluster is a row that wraps", async () => {
  await page.viewport(320, 800);
  const rects = make("jn-cluster", 12);
  expect(rects[1].top).toBe(rects[0].top);
  expect(rects.at(-1).top).toBeGreaterThan(rects[0].top);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});

test("a grid fits as many columns as it can and one on a phone", async () => {
  await page.viewport(1024, 800);
  let [a, b] = make("jn-grid");
  expect(b.top).toBe(a.top);
  box.remove();
  await page.viewport(320, 800);
  [a, b] = make("jn-grid");
  expect(b.top).toBeGreaterThan(a.top);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});

test("a container is centered and never wider than its maximum", async () => {
  await page.viewport(1600, 800);
  make("jn-container", 1);
  const r = box.getBoundingClientRect();
  expect(Math.round(r.left)).toBe(Math.round(document.documentElement.clientWidth - r.right));
  expect(r.width).toBeLessThanOrEqual(72 * 16);
});

// #159: a page that becomes long enough to scroll keeps its width; the scrollbar's room is reserved.
test("the layout does not move when the page starts to scroll", async () => {
  await page.viewport(800, 600);
  document.body.classList.add("jn-root");
  try {
    expect(getComputedStyle(document.documentElement).scrollbarGutter).toBe("stable");
    box = document.createElement("div");
    document.body.append(box);
    const before = document.documentElement.clientWidth;
    box.style.blockSize = "3000px";
    expect(document.documentElement.clientWidth).toBe(before);
  } finally {
    document.body.classList.remove("jn-root");
  }
});

test("without jn-root on the body joinery leaves the page's scrollbar alone", () => {
  expect(getComputedStyle(document.documentElement).scrollbarGutter).toBe("auto");
});

test("a primitive inside a wider gap keeps its own default gap", () => {
  box = document.createElement("div");
  box.className = "jn-stack jn-gap-6";
  const inner = document.createElement("div");
  inner.className = "jn-cluster";
  box.append(inner);
  document.body.append(box);
  expect(getComputedStyle(inner).columnGap).toBe(space(2));
});

// #163: an icon and text inside a button stay in one row, gap included, even when the button is narrow.
test("a button keeps its icon beside its text", () => {
  box = document.createElement("div");
  box.style.inlineSize = "120px";
  box.innerHTML = '<button class="jn-button jn-button--primary"><span class="jn-button__label"><svg width="16" height="16" aria-hidden="true"></svg>Add a step</span></button>';
  document.body.append(box);
  const icon = box.querySelector("svg").getBoundingClientRect();
  const label = box.querySelector(".jn-button__label");
  expect(getComputedStyle(label).display).toMatch(/flex$/); // a flex item: inline-flex is computed as flex
  expect(getComputedStyle(label).columnGap).toBe(space(2));
  expect(icon.top).toBeGreaterThanOrEqual(label.getBoundingClientRect().top);
  expect(icon.bottom).toBeLessThanOrEqual(label.getBoundingClientRect().bottom);
});

// #84: an asymmetric glyph is moved toward its open side. The glyphs are not mirrored right to left, so the
// open side, and with it the move, is the same there (#223).
test("an optical icon moves an eighth of its size toward its open side", () => {
  box = document.createElement("div");
  box.innerHTML = '<svg class="jn-icon jn-icon--optical" aria-hidden="true"></svg><div dir="rtl"><svg class="jn-icon jn-icon--optical" aria-hidden="true"></svg></div>';
  document.body.append(box);
  const [ltr, rtl] = box.querySelectorAll("svg");
  const size = parseFloat(getComputedStyle(ltr).inlineSize);
  expect(parseFloat(getComputedStyle(ltr).translate)).toBeCloseTo(size / 8, 1);
  expect(parseFloat(getComputedStyle(rtl).translate)).toBeCloseTo(size / 8, 1);
  expect(getComputedStyle(rtl).transform).toBe("none");
});

test("a quiet button's label keeps its underline", () => {
  box = document.createElement("div");
  box.innerHTML = '<button class="jn-button jn-button--quiet"><span class="jn-button__label">Skip</span></button>';
  document.body.append(box);
  expect(getComputedStyle(box.querySelector(".jn-button__label")).textDecorationLine).toBe("underline");
});

// #169: scroll areas inside components keep their width when they start or stop scrolling.
test.each([".jn-combobox__list", ".jn-command__list", ".jn-menu__list", ".jn-dialog.jn-drawer", ".jn-dialog.jn-sheet", ".jn-dialog"])("%s reserves its scrollbar gutter", selector => {
  box = document.createElement("div");
  const [first, ...rest] = selector.slice(1).split(".");
  const el = document.createElement(selector.includes("dialog") ? "dialog" : "div");
  el.className = [first, ...rest].join(" ");
  box.append(el);
  document.body.append(box);
  expect(getComputedStyle(el).scrollbarGutter).toMatch(/^stable/);
});

// An invalid field keeps its error border under the pointer.
test("hovering an invalid field keeps the error border", async () => {
  box = document.createElement("div");
  box.innerHTML = '<div class="jn-field"><input class="jn-field__control" aria-invalid="true"></div>';
  document.body.append(box);
  const input = box.querySelector("input");
  const error = getComputedStyle(input).borderColor;
  await page.elementLocator(input).hover();
  expect(getComputedStyle(input).borderColor).toBe(error);
});

// Jinja renders the same HTML (parity test), so the three client frameworks cover the layout.
for (const fw of ["react", "vue", "svelte"]) test(`a toast rises above a bottom bar instead of covering it (${fw})`, async () => {
  await page.viewport(390, 844);
  const { mountComponent } = await import("./mount.js");
  const bar = await mountComponent(fw, "BottomBar", { props: { label: "Main", items: [{ href: "/", label: "Queue", current: true }, { href: "/found", label: "Found" }, { href: "/search", label: "Search" }] } });
  bar.target.style.cssText = "position: fixed; inset: auto 0 0";
  const toast = await mountComponent(fw, "UndoToast", { props: { open: true, message: "Moved 3 videos to the archive" } });
  try {
    const barTop = bar.target.querySelector(".jn-bar").getBoundingClientRect().top;
    const boxBottom = toast.target.querySelector(".jn-toast__box").getBoundingClientRect().bottom;
    expect(boxBottom).toBeLessThanOrEqual(barTop);
  } finally { toast.destroy(); bar.destroy(); }
});

test("a stacked table shows rows as cards on a phone and keeps its header for screen readers", async () => {
  const { mountComponent } = await import("./mount.js");
  const tables = Object.values(import.meta.glob("../../registry/components/table.json", { import: "default", eager: true }))[0];
  const ex = tables.examples.find(e => e.props?.stack);
  for (const [width, stacked] of [[390, true], [1024, false]]) {
    await page.viewport(width, 800);
    const m = await mountComponent("react", "Table", ex);
    try {
      const cell = m.target.querySelector("td.jn-table__cell");
      expect(getComputedStyle(cell).display).toBe(stacked ? "grid" : "table-cell");
      expect(getComputedStyle(m.target.querySelector("thead th")).position).toBe(stacked ? "absolute" : "static");
      expect(m.target.scrollWidth).toBeLessThanOrEqual(width);
      // Compact: the cells are tighter than the default 8px, on any width.
      if (!stacked) expect(parseFloat(getComputedStyle(cell).paddingTop)).toBe(4);
    } finally { m.destroy(); }
  }
});

// #110: pages built from weak prompts started at the window's very edge.
test("the main container and the app bar keep their distance from the window's edges by themselves", async () => {
  await page.viewport(1000, 800);
  box = document.createElement("div");
  box.innerHTML = '<header class="jn-appbar"><a class="jn-appbar__home" href="#"><span class="jn-appbar__title">App</span></a></header><main class="jn-container"><header class="jn-appbar"><a class="jn-appbar__home" href="#">In</a></header></main>';
  document.body.append(box);
  const [outer, inner] = box.querySelectorAll(".jn-appbar"), main = box.querySelector("main");
  expect(getComputedStyle(outer).paddingInlineStart).toBe("16px");
  expect(getComputedStyle(inner).paddingInlineStart).toBe("0px"); // the container has it already
  expect(inner.getBoundingClientRect().top - main.getBoundingClientRect().top).toBe(parseFloat(getComputedStyle(main).paddingBlockStart));
  expect(parseFloat(getComputedStyle(main).paddingBlockStart)).toBeGreaterThan(16);
});

test("a tag or a button in a stacked table cell keeps its own width", async () => {
  await page.viewport(400, 800);
  box = document.createElement("div");
  box.innerHTML = '<div class="jn-table jn-table--stack"><table class="jn-table__table"><tbody><tr><td class="jn-table__cell" data-label="Status"><span class="jn-status">Low</span></td><td class="jn-table__cell" data-label="Upload"><div class="jn-progress"></div></td></tr></tbody></table></div>';
  document.body.append(box);
  expect(box.querySelector(".jn-status").getBoundingClientRect().width).toBeLessThan(100);
  expect(box.querySelector(".jn-progress").getBoundingClientRect().width).toBeGreaterThan(150); // it has no width of its own
});
