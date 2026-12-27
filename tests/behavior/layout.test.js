// Layout primitives (#117): stack, cluster, grid and container place their children with gaps from the
// space scale, and the grid collapses to one column on a phone.
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";
import { watchActionBar } from "@codecaros/joinery-core/behaviors/action-bar.js";
import { checkedValues } from "@codecaros/joinery-core/behaviors/checked.js";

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

// #258: what apps used to write themselves.
test("headings an app writes follow the type scale, a component's own title does not change", () => {
  box = document.createElement("div");
  box.className = "jn-root";
  box.innerHTML = '<h1>One</h1><h2>Two</h2><h3>Three</h3><h2 class="jn-empty__title">Own</h2><p class="jn-quiet jn-small">Later</p>';
  document.body.append(box);
  const px = name => { const probe = document.createElement("i"); probe.style.fontSize = `var(${name})`; box.append(probe); const v = getComputedStyle(probe).fontSize; probe.remove(); return v; };
  const size = el => getComputedStyle(el).fontSize;
  expect(size(box.querySelector("h1"))).toBe(px("--jn-text-xl"));
  expect(size(box.querySelector("h2"))).toBe(px("--jn-text-l"));
  expect(size(box.querySelector("h3"))).toBe(px("--jn-text-m"));
  expect(size(box.querySelector("p"))).toBe(px("--jn-text-s"));
});

test("a status message that waits for its text takes no gap in a stack", () => {
  box = document.createElement("div");
  box.className = "jn-stack";
  box.innerHTML = '<p>One</p><p class="jn-message jn-message--info" role="status"></p><p>Two</p>';
  document.body.append(box);
  const [one, message, two] = box.children;
  expect(Math.round(two.getBoundingClientRect().top - one.getBoundingClientRect().bottom)).toBe(parseInt(space(3)));
  message.innerHTML = '<span class="jn-message__text">Saved</span>';
  expect(two.getBoundingClientRect().top - one.getBoundingClientRect().bottom).toBeGreaterThan(parseInt(space(3)) * 2);
});

// #257: the bar stays at the bottom, and what takes the focus scrolls to above it.
test("an action bar stays in the window and never covers the focused field", async () => {
  await page.viewport(400, 500);
  box = document.createElement("form");
  box.className = "jn-root";
  box.innerHTML = Array.from({ length: 30 }, (_, i) => `<p><input id="f${i}" aria-label="Field ${i}"></p>`).join("") + '<div class="jn-actionbar"><button class="jn-button jn-button--primary">Save</button></div>';
  document.body.append(box);
  const bar = box.querySelector(".jn-actionbar");
  window.scrollTo(0, 0);
  expect(Math.round(bar.getBoundingClientRect().bottom)).toBe(500);
  for (const i of [9, 15, 22]) {
    box.querySelector(`#f${i}`).focus();
    expect(box.querySelector(`#f${i}`).getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.getBoundingClientRect().top);
  }
  window.scrollTo(0, 0);
});

// #249: scrolled in both directions, the names are still there and nothing shows through them.
test.each(["ltr", "rtl"])("a table keeps its column and row names in view (%s)", async dir => {
  await page.viewport(400, 500);
  box = document.createElement("div");
  box.className = "jn-root";
  box.dir = dir;
  const cells = n => Array.from({ length: 8 }, (_, i) => `<td class="jn-table__cell">value ${n}.${i}</td>`).join("");
  box.innerHTML = `<div class="jn-table jn-table--sticky-header jn-table--sticky-column" tabindex="0"><table class="jn-table__table"><thead><tr>${Array.from({ length: 9 }, (_, i) => `<th class="jn-table__head">Column ${i}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: 30 }, (_, n) => `<tr><th class="jn-table__cell jn-table__cell--row">Row ${n}</th>${cells(n)}</tr>`).join("")}</tbody></table></div>`;
  document.body.append(box);
  const region = box.firstChild;
  region.scrollTo({ top: 400, left: dir === "rtl" ? -300 : 300, behavior: "instant" });
  await new Promise(requestAnimationFrame);
  const r = region.getBoundingClientRect(), corner = region.querySelector("thead th").getBoundingClientRect();
  expect(region.scrollTop).toBe(400);
  expect(Math.round(corner.top)).toBe(Math.round(r.top));
  expect(Math.round(dir === "rtl" ? r.right - corner.right : corner.left - r.left)).toBeLessThanOrEqual(1);
  // The names lie on top of the values.
  const x = dir === "rtl" ? r.right - 20 : r.left + 20;
  expect(document.elementFromPoint(x, r.top + 10).textContent).toBe("Column 0");
  expect(document.elementFromPoint(x, r.top + 200).className).toContain("jn-table__cell--row");
  expect(document.elementFromPoint(r.left + 200, r.top + 10).className).toContain("jn-table__head");
  expect(getComputedStyle(region.querySelector("thead th")).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
});

// #257: with more buttons, a message, inside a Dialog, a sheet or a drawer, the focused field is never under
// the bar, and nothing shows below it.
const fields = Array.from({ length: 30 }, (_, i) => `<p><input id="f${i}" aria-label="Field ${i}"></p>`).join("");
const manyButtons = ["Save", "Save and add another", "Cancel the whole thing"].map(t => `<button type="button" class="jn-button">${t}</button>`).join("");
test.each([
  ["the page", "", "", ""],
  ["a Dialog", '<dialog class="jn-dialog">', "</dialog>", ""],
  ["a BottomSheet", '<dialog class="jn-dialog jn-sheet">', "</dialog>", ""],
  ["a Drawer", '<dialog class="jn-dialog jn-drawer">', "</dialog>", ""],
  ["a page with a BottomBar", "", "", '<nav class="jn-bar"><ul class="jn-bar__list"><li><a class="jn-bar__item" href="#a"><span class="jn-bar__icon"></span><span class="jn-bar__label">Home</span></a></li></ul></nav>'],
])("three wrapping buttons in %s cover no focused field", async (_, open, close, after) => {
  await page.viewport(360, 640);
  box = document.createElement("div");
  box.className = "jn-root";
  box.innerHTML = `${open}<form>${fields}<div class="jn-actionbar">${manyButtons}</div></form>${close}${after}`;
  document.body.append(box);
  const dialog = box.querySelector("dialog"), bar = box.querySelector(".jn-actionbar"), bottom = box.querySelector(".jn-bar");
  dialog?.showModal();
  const stop = watchActionBar(bar);
  await Promise.allSettled(document.getAnimations().map(a => a.finished));
  await new Promise(r => setTimeout(r, 50));
  expect(bar.getBoundingClientRect().height).toBeGreaterThan(100); // it did wrap
  for (const i of [8, 15, 22]) {
    const field = box.querySelector(`#f${i}`);
    field.focus();
    expect(field.getBoundingClientRect().bottom, `field ${i}`).toBeLessThanOrEqual(bar.getBoundingClientRect().top);
    if (dialog) {
      const d = dialog.getBoundingClientRect(), b = bar.getBoundingClientRect(), edge = parseFloat(getComputedStyle(dialog).borderBottomWidth);
      expect(Math.abs(d.bottom - edge - b.bottom), "at the lower edge").toBeLessThanOrEqual(1);
      expect(b.left, "inside the dialog").toBeGreaterThanOrEqual(d.left);
    } else expect(Math.abs((bottom?.getBoundingClientRect().top ?? 640) - bar.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
  }
  dialog?.close();
  stop();
  window.scrollTo(0, 0);
});

// #249: the sticky names take the surface they are on, and stay under the page's own sticky bars.
test("a sticky table in a Dialog is on its surface, and lies under an ActionBar on a page", async () => {
  await page.viewport(400, 500);
  box = document.createElement("div");
  box.className = "jn-root";
  const table = `<div class="jn-table jn-table--sticky-header jn-table--sticky-column"><table class="jn-table__table"><thead><tr><th class="jn-table__head">A</th><th class="jn-table__head">B</th></tr></thead><tbody>${"<tr><th class='jn-table__cell jn-table__cell--row'>Row</th><td class='jn-table__cell'>1</td></tr>".repeat(40)}</tbody></table></div>`;
  box.innerHTML = `<dialog class="jn-dialog" data-theme="dark">${table}</dialog><div class="page"><div style="height:400px"></div>${table}<div class="jn-actionbar"><button class="jn-button">Save</button></div></div>`;
  document.body.append(box);
  const dialog = box.querySelector("dialog");
  dialog.showModal();
  for (const cell of dialog.querySelectorAll("thead th:first-child, tbody th")) expect(getComputedStyle(cell).backgroundColor).toBe(getComputedStyle(dialog).backgroundColor);
  dialog.close();
  window.scrollTo(0, 0);
  const bar = box.querySelector(".jn-actionbar").getBoundingClientRect(), head = box.querySelector(".page thead").getBoundingClientRect();
  const y = Math.max(bar.top, head.top) + 4;
  expect(y).toBeLessThan(Math.min(bar.bottom, head.bottom)); // they do overlap
  expect(document.elementFromPoint(20, y).closest(".jn-actionbar")).not.toBe(null);
});

// #256: the list has a width where its parent asks for one, and the columns line up with and without links.
test("a description list keeps its columns and its width", async () => {
  await page.viewport(800, 500);
  box = document.createElement("div");
  box.className = "jn-root";
  const row = (l, a = "") => `<div class="jn-facts__item"><dt class="jn-facts__label">${l}</dt><dd class="jn-facts__value">Value</dd>${a && `<dd class="jn-facts__action"><a href="#x">${a}</a></dd>`}</div>`;
  const list = `<dl class="jn-facts">${row("Name", "Change")}${row("Size")}${row("Delivery", "Change the address")}</dl>`;
  box.innerHTML = `${list}<div class="jn-cluster">${list}</div>`;
  document.body.append(box);
  const [wide, inCluster] = box.querySelectorAll("dl");
  expect(new Set([...wide.querySelectorAll(".jn-facts__value")].map(v => Math.round(v.getBoundingClientRect().left))).size).toBe(1);
  expect(inCluster.getBoundingClientRect().width).toBeGreaterThan(250);
  await page.viewport(280, 500);
  expect(inCluster.getBoundingClientRect().right).toBeLessThanOrEqual(280);
});

// #258: the search takes the room the filters leave.
test("the search field of a filter bar grows", async () => {
  await page.viewport(900, 500);
  box = document.createElement("div");
  box.className = "jn-root";
  const field = type => `<div class="jn-field"><label class="jn-field__label">x</label><input class="jn-field__control" type="${type}"></div>`;
  box.innerHTML = `<div class="jn-filterbar"><div class="jn-filterbar__controls">${field("search")}${field("text")}</div></div>`;
  document.body.append(box);
  const [search, other] = [...box.querySelectorAll(".jn-field")].map(f => f.getBoundingClientRect().width);
  expect(search).toBeGreaterThan(other + 100);
});

// #255: a search that narrows the options must not untick what it hides.
test("a checkbox group keeps ticked values that are not shown", () => {
  box = document.createElement("div");
  box.innerHTML = '<input type="checkbox" value="b" checked><input type="checkbox" value="c">';
  expect(checkedValues(box, ["a", "b", "c"])).toEqual(["b", "a"]);
  expect(checkedValues(box)).toEqual(["b"]);
});
