// Print (#261): with print media emulated, the page's content is there in full and the app's controls are not.
import { afterEach, beforeEach, expect, test } from "vitest";
import { commands, page } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";

const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
const html = name => components.find(c => c.name === name).examples[0].html;
const show = markup => { document.body.className = "jn-root"; document.body.innerHTML = markup; };
const seen = el => el.checkVisibility({ contentVisibilityAuto: true }) && el.getBoundingClientRect().height > 0;
beforeEach(async () => { await page.viewport(700, 900); await commands.emulateMedia({ media: "print" }); });
afterEach(async () => { await commands.emulateMedia({ media: "screen" }); delete document.documentElement.dataset.scheme; show(""); await page.viewport(414, 896); });

test.each(["AppBar", "BottomBar", "NavRail", "ActionBar", "Button", "CopyButton", "UndoToast", "Pagination", "SkipLink", "ConsentBanner", "ChatComposer", "Menu", "Popover"])("%s is not printed", name => {
  show(html(name));
  expect([...document.body.querySelectorAll("*")].filter(seen).map(el => el.className)).toEqual([]);
});

test("an open Dialog leaves the paper to the page", () => {
  show(`<p>Recipe</p>${html("Dialog")}`);
  const dialog = document.querySelector("dialog");
  dialog.close();
  dialog.showModal();
  expect(seen(dialog)).toBe(false);
  expect(seen(document.querySelector("p"))).toBe(true);
  dialog.close();
});

test("closed parts are printed open", () => {
  show(`${html("Disclosure")}${html("Accordion")}${html("Tabs")}`);
  for (const d of document.querySelectorAll("details")) d.open = false;
  const parts = [...document.querySelectorAll(".jn-disclosure__body, .jn-tabs__panel")];
  expect(parts.length).toBeGreaterThan(5);
  expect(parts.filter(p => !seen(p)).map(p => p.textContent)).toEqual([]);
  expect(getComputedStyle(document.querySelector(".jn-tabs__panel[hidden]"), "::before").content).toMatch(/"\w+"/);
});

test("what a control says or wraps stays on the paper", () => {
  const menu = components.find(c => c.name === "Menu").examples[1].html;
  show(`${menu}<p>Read <span class="jn-tooltip"><a href="/terms">the terms</a><span class="jn-tooltip__bubble" role="tooltip">Opens a page</span></span> first.</p>${html("LoadMore")}${html("SegmentedControl")}${html("TreeView")}
    <textarea class="jn-field__control" rows="3">${"line\n".repeat(40)}</textarea>`);
  document.querySelector(".jn-tree__group").hidden = true;
  for (const part of [".jn-menu__area", ".jn-tooltip a", ".jn-more__status", ".jn-segmented__option[aria-pressed=true]", ".jn-tree__group"]) expect(seen(document.querySelector(part)), part).toBe(true);
  for (const part of [".jn-menu__list", ".jn-tooltip__bubble", ".jn-more .jn-button"]) expect(seen(document.querySelector(part)), part).toBe(false);
  const text = document.querySelector("textarea");
  expect(text.scrollHeight).toBeLessThanOrEqual(text.clientHeight + 1);
});

test("ink on white, also in the dark scheme", () => {
  document.documentElement.dataset.scheme = "dark";
  show("<p>Text</p>");
  expect(getComputedStyle(document.body).color).toBe("rgb(17, 17, 17)");
  expect(getComputedStyle(document.body).backgroundColor).toBe("rgb(255, 255, 255)");
});

test("nothing is cut: tables, long lists and code grow to their content", () => {
  const rows = Array.from({ length: 80 }, (_, i) => `<tr><th class="jn-table__cell jn-table__cell--row">Row ${i}</th><td class="jn-table__cell">1</td></tr>`).join("");
  show(`<div class="jn-table jn-table--sticky-header jn-table--sticky-column"><table class="jn-table__table"><thead><tr><th class="jn-table__head">A</th><th class="jn-table__head">B</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${components.find(c => c.name === "CheckboxGroup").examples[1].html}${html("CodeBlock")}${html("ScrollRow")}${html("SplitPanels")}`);
  const cut = [...document.querySelectorAll(".jn-table, .jn-checks__list, .jn-code__body, .jn-scroll-row__track, .jn-split__pane")]
    .filter(el => getComputedStyle(el).overflowY !== "visible" || el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > 700);
  expect(cut.map(el => el.className)).toEqual([]);
  expect(getComputedStyle(document.querySelector(".jn-table__head")).position).toBe("static");
});

test("jn-no-print, jn-print-only and the addresses of links in a text", async () => {
  show('<p class="jn-no-print">Screen</p><p class="jn-print-only">Paper</p><div class="jn-prose"><a href="https://example.org/a">Site</a> <a href="/b">Page</a></div>');
  const [no, only] = document.querySelectorAll("p"), [site, own] = document.querySelectorAll("a");
  expect([seen(no), seen(only)]).toEqual([false, true]);
  expect(getComputedStyle(site, "::after").content).toContain("https://example.org/a");
  expect(getComputedStyle(own, "::after").content).toBe("none");
  await commands.emulateMedia({ media: "screen" });
  expect([seen(no), seen(only)]).toEqual([true, false]);
});
