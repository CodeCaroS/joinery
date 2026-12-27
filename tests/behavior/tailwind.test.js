// joinery with Tailwind 4 (#260): Tailwind's reset changes no component, and utilities and dark: follow joinery.
import { afterAll, beforeAll, expect, inject, test } from "vitest";
import { commands, page } from "vitest/browser";

const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
const frames = {};
beforeAll(async () => {
  await page.viewport(900, 900);
  for (const [name, css] of Object.entries(inject("styles"))) {
    const frame = document.createElement("iframe");
    frame.style.cssText = "width:800px;height:900px;position:absolute;inset:0;border:0";
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write('<!doctype html><html lang="en"><head></head><body class="jn-root"><div id="box" style="width:700px"></div></body></html>');
    doc.close();
    doc.head.append(Object.assign(doc.createElement("style"), { textContent: `${css} *, ::before, ::after, ::backdrop { animation: none !important; transition: none !important; }` }));
    frames[name] = frame;
  }
});
afterAll(async () => { for (const f of Object.values(frames)) f.remove(); await page.viewport(414, 896); });

// Where every part is and how it looks. An input without words of its own has no text whose color could show.
function look(frame, html) {
  const win = frame.contentWindow, box = frame.contentDocument.querySelector("#box");
  box.innerHTML = html;
  for (const layer of box.querySelectorAll("dialog, [popover]")) {
    if (layer.tagName === "DIALOG") { layer.close(); layer.showModal(); } else layer.showPopover();
  }
  return [...box.querySelectorAll("*")].map(el => {
    const r = el.getBoundingClientRect(), s = win.getComputedStyle(el), words = el.textContent.trim() !== "";
    return { el: `${el.tagName} ${el.getAttribute("class")}`, at: [r.x, r.y, r.width, r.height],
      style: [s.backgroundColor, s.borderTopWidth, s.cursor, s.borderTopLeftRadius, ...(words ? [s.color, s.fontWeight, s.fontSize, s.textDecorationLine] : [])].join(" ") };
  });
}

test("every example looks the same with Tailwind's reset under it", () => {
  const found = [];
  for (const el of components) for (const ex of el.examples) {
    const alone = look(frames.joinery, ex.html), both = look(frames.tailwind, ex.html);
    const i = alone.findIndex((a, k) => a.style !== both[k].style || a.at.some((v, n) => Math.abs(v - both[k].at[n]) > 1.5));
    if (i >= 0) found.push(`${el.name}, ${ex.name}: ${alone[i].el}\n  ${alone[i].at} ${alone[i].style}\n  ${both[i].at} ${both[i].style}`);
  }
  expect(found).toEqual([]);
});

test("a utility wins over a component, and tokens and dark: follow joinery's attributes", () => {
  const frame = frames.tailwind, win = frame.contentWindow, root = frame.contentDocument.documentElement;
  frame.contentDocument.querySelector("#box").innerHTML = '<button class="jn-button jn-button--primary bg-soft rounded-md p-4">Save</button><p class="dark:bg-marker">Text</p>';
  const [button, p] = frame.contentDocument.querySelector("#box").children;
  const bg = el => win.getComputedStyle(el).backgroundColor;
  expect(win.getComputedStyle(button).paddingLeft).toBe("16px");
  root.dataset.scheme = "light";
  expect([bg(button), bg(p)]).toEqual(["rgb(244, 244, 244)", "rgba(0, 0, 0, 0)"]);
  root.dataset.scheme = "dark";
  expect([bg(button), bg(p)]).toEqual(["rgb(28, 28, 28)", "rgb(255, 225, 77)"]);
  root.dataset.theme = "blue";
  expect(bg(button)).not.toBe("rgb(28, 28, 28)");
  delete root.dataset.theme;
  delete root.dataset.scheme;
});

test("a running text keeps its paragraphs and bullets", () => {
  const text = '<div class="jn-prose"><h2>Title</h2><p>One</p><p>Two <a href="/">link</a></p><ul><li>First</li></ul><ol><li>First</li></ol><blockquote>Said</blockquote></div>';
  expect(look(frames.tailwind, text)).toEqual(look(frames.joinery, text));
  const ul = frames.tailwind.contentDocument.querySelector("ul");
  expect(frames.tailwind.contentWindow.getComputedStyle(ul).listStyleType).toBe("disc");
});

test("on paper dark: does not apply, and jn-print-only stays off the screen beside a layout class", async () => {
  const frame = frames.tailwind, win = frame.contentWindow, root = frame.contentDocument.documentElement, box = frame.contentDocument.querySelector("#box");
  root.dataset.scheme = "dark";
  box.innerHTML = '<p class="dark:bg-marker">Text</p><p class="jn-print-only flex">Paper</p><button class="jn-button print:inline-flex">Kept</button>';
  const [dark, paper, button] = [...box.children].map(el => win.getComputedStyle(el));
  expect([dark.backgroundColor, paper.display]).toEqual(["rgb(255, 225, 77)", "none"]);
  await commands.emulateMedia({ media: "print" });
  expect([dark.backgroundColor, paper.display, button.display]).toEqual(["rgba(0, 0, 0, 0)", "flex", "inline-flex"]);
  await commands.emulateMedia({ media: "screen" });
  delete root.dataset.scheme;
});
