// What an app does around the components (#268, #269, #270): it takes them out of the page, renders them again,
// sets values while a field has the focus. The scenarios in the features mount one component and change its props;
// these need a small app around it.
import { afterEach, describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { act, createElement as e, createRef, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { createApp, h, nextTick, reactive } from "vue";
import * as React from "@codecaros/joinery-react";
import * as Vue from "@codecaros/joinery-vue";
import { enhance } from "@codecaros/joinery-core/behaviors/enhance.js";
import { watchActionBar } from "@codecaros/joinery-core/behaviors/action-bar.js";
import { mountSvelte } from "./mount-svelte.svelte.js";
import "@codecaros/joinery-core/joinery.css";

const cleanup = [];
afterEach(() => { while (cleanup.length) cleanup.pop()(); });
const div = (html = "") => { const el = document.createElement("div"); el.innerHTML = html; document.body.append(el); cleanup.push(() => el.remove()); return el; };
const settle = () => new Promise(r => setTimeout(r, 30));

/** Renders one component from state; set() changes the state, gone() takes the component out of the page. */
const APPS = {
  react(name, state, on = {}, wrap = x => x) {
    const root = createRoot(div());
    let set;
    const App = () => {
      const [s, setS] = useState({ ...state, there: true });
      set = next => act(() => setS(old => ({ ...old, ...(typeof next === "function" ? next(old) : next) })));
      const { there, ...props } = s;
      const handlers = Object.fromEntries(Object.entries(on).map(([k, fn]) => [k, (...a) => setS(old => ({ ...old, ...fn(old, ...a) }))]));
      return there ? e(React[name], { ...props, ...handlers }) : null;
    };
    act(() => root.render(wrap(e(App))));
    cleanup.push(() => act(() => root.unmount()));
    return { set, gone: () => set({ there: false }) };
  },
  vue(name, state, on = {}) {
    const s = reactive({ ...state, there: true });
    const handlers = Object.fromEntries(Object.entries(on).map(([k, fn]) => [k === "onChange" && Vue[name].props?.modelValue ? "onUpdate:modelValue" : k, (...a) => Object.assign(s, fn(s, ...a))]));
    const app = createApp({ render: () => {
      const { there, value, ...props } = s;
      return there ? h(Vue[name], { ...props, ...(Vue[name].props?.modelValue && value !== undefined ? { modelValue: value } : {}), ...handlers }) : null;
    } });
    app.mount(div());
    cleanup.push(() => app.unmount());
    const set = async next => { Object.assign(s, next); await nextTick(); };
    return { set, gone: () => set({ there: false }) };
  },
  svelte(name, state, on = {}) {
    let there = true;
    const events = { change: "onChange", open: "onOpen", retry: "onRetry", remove: "onRemove" };
    const app = mountSvelte(name, { props: { ...state } }, (type, value) => { const fn = on[events[type]]; if (fn) queueMicrotask(() => set(fn(new Proxy({}, { get: (_, k) => app.get(k) }), value))); }, div());
    const set = next => { for (const [k, v] of Object.entries(next)) app.set(k, v); };
    const gone = () => { if (there) app.destroy(); there = false; };
    cleanup.push(gone);
    return { set, gone };
  },
};
const button = name => [...document.querySelectorAll("button")].find(b => (b.getAttribute("aria-label") ?? b.textContent.trim()) === name);
const COUNTRIES = [{ value: "at", label: "Austria" }, { value: "de", label: "Germany" }];
/** Puts a form around the component a control belongs to. */
const inForm = control => {
  const root = control.closest(".jn-field").parentElement;
  const form = document.createElement("form");
  root.before(form);
  form.append(root);
  cleanup.unshift(() => form.remove());
  return form;
};

describe.each(Object.keys(APPS))("%s", fw => {
  test.each([
    ["Dialog", { title: "Rename" }], ["BottomSheet", { title: "Share" }], ["Drawer", { title: "Menu", items: [{ href: "#a", label: "A" }] }],
    ["CommandMenu", { commands: [{ id: "a", label: "Open" }] }], ["ConfirmDialog", { title: "Delete?", confirmLabel: "Delete" }],
  ])("%s taken out of the page while open gives the focus back and reports nothing", async (name, props) => {
    const opener = Object.assign(document.createElement("button"), { textContent: "Opener" });
    div().append(opener);
    opener.focus();
    let closed = 0;
    const app = APPS[fw](name, { id: "d", ...props, open: true }, { onClose: () => { closed++; return {}; } });
    await settle();
    expect(document.querySelector("dialog").open).toBe(true);
    await app.gone();
    await settle();
    expect(document.querySelector("dialog")).toBe(null);
    expect(document.activeElement).toBe(opener);
    expect(closed).toBe(0);
  });

  test("Pagination keeps the focus on Next at the last page and on Previous at the first", async () => {
    APPS[fw]("Pagination", { page: 2, count: 3 }, { onChange: (s, page) => ({ page }) });
    button("Next").focus();
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(document.activeElement).toBe(button("Next"));
    expect(button("Next").getAttribute("aria-disabled")).toBe("true");
    button("Previous").focus();
    await userEvent.keyboard("{Enter}");
    await settle();
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(document.activeElement).toBe(button("Previous"));
  });

  test("FileUpload moves the focus on after Remove and Retry", async () => {
    const files = ["a", "b", "c"].map(id => ({ id, name: `${id}.txt`, state: "failed", error: "No connection" }));
    APPS[fw]("FileUpload", { label: "Add files", removable: true, files }, {
      onRemove: (s, id) => ({ files: s.files.filter(f => f.id !== id) }),
      onRetry: (s, id) => ({ files: s.files.map(f => (f.id === id ? { ...f, state: "uploading", error: undefined } : f)) }),
    });
    const press = async name => { button(name).focus(); await userEvent.keyboard("{Enter}"); await settle(); };
    await press("Remove a.txt");
    expect(document.activeElement).toBe(button("Retry b.txt"));
    await press("Retry b.txt");
    expect(document.activeElement).toBe(button("Remove b.txt"));
    await press("Remove c.txt");
    expect(document.activeElement).toBe(button("Remove b.txt"));
    await press("Remove b.txt");
    expect(document.activeElement).toBe(document.querySelector('input[type="file"]'));
  });

  test("FilterChips: Show fewer goes, the focus stays in the group", async () => {
    APPS[fw]("FilterChips", { id: "f", label: "Kind", visible: 1, value: [], options: ["a", "b"].map(v => ({ value: v, label: v })) }, { onChange: (s, value) => ({ value }) });
    await userEvent.click(button("Show 1 more"));
    await userEvent.click(button("b"));
    await settle();
    document.querySelector(".jn-chips__more").focus();
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(document.querySelector(".jn-chips__more")).toBe(null);
    expect(document.activeElement).toBe(button("b"));
  });

  test("Autocomplete shows what the app sets while it has the focus", async () => {
    const app = APPS[fw]("Autocomplete", { id: "q", label: "Search", value: "", suggestions: ["Hello"] }, { onChange: (s, value) => ({ value }) });
    const input = document.getElementById("q");
    input.focus();
    await userEvent.keyboard("hel");
    await settle();
    expect(input.value).toBe("hel");
    await app.set({ value: "" });
    await settle();
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("");
  });

  test("Combobox stays empty when the app keeps the picked option elsewhere", async () => {
    APPS[fw]("Combobox", { id: "c", label: "Country", value: "", options: [{ value: "de", label: "Germany" }] }, { onChange: () => ({ value: "" }) });
    const input = document.getElementById("c");
    input.focus();
    await userEvent.keyboard("ger");
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(input.value).toBe("");
  });

  test.each(["TextField", "PasswordField"])("%s without a bound value keeps the text when it renders again", async name => {
    const app = APPS[fw](name, { id: "t", label: "Text" });
    const input = document.getElementById("t");
    input.focus();
    await userEvent.keyboard("hello");
    await app.set({ error: "Too short" });
    await settle();
    expect(input.value).toBe("hello");
    expect(input.getAttribute("value") ?? "").toBe(""); // what is typed is no attribute: a reset empties the field
    const form = document.createElement("form");
    input.closest(".jn-field").before(form);
    form.append(input.closest(".jn-field"));
    cleanup.push(() => form.replaceWith(...form.childNodes));
    form.reset();
    expect(input.value).toBe("");
  });

  // Not Svelte: bind:value holds the text at once, so a later value there is always a wish of the app.
  test.skipIf(fw === "svelte")("Autocomplete keeps what is typed when the app answers late", async () => {
    let app;
    app = APPS[fw]("Autocomplete", { id: "q", label: "Search", value: "", suggestions: [] }, { onChange: (s, value) => { setTimeout(() => app.set({ value }), 60); return {}; } });
    const input = document.getElementById("q");
    input.focus();
    for (const key of "hello wor") { await userEvent.keyboard(key); await new Promise(r => setTimeout(r, 25)); }
    await new Promise(r => setTimeout(r, 150));
    expect(input.value).toBe("hello wor");
  });

  test("Autocomplete takes a value the app sets, also a text typed a moment ago", async () => {
    const app = APPS[fw]("Autocomplete", { id: "q", label: "Search", value: "", suggestions: [] }, { onChange: (s, value) => ({ value }) });
    const input = document.getElementById("q");
    input.focus();
    await userEvent.keyboard("x{Backspace}hello");
    await settle();
    await app.set({ value: "" });
    await settle();
    expect(input.value).toBe("");
  });

  test("Combobox whose app takes its value away again sends nothing", async () => {
    const app = APPS[fw]("Combobox", { id: "c", label: "Country", name: "country", options: COUNTRIES, value: "de" });
    await settle();
    const hidden = document.querySelector(".jn-combobox__value");
    expect(hidden.value).toBe("de");
    await app.set({ value: undefined });
    await settle();
    expect([document.getElementById("c").value, hidden.value]).toEqual(["", ""]);
    // From here on the field keeps its own choice.
    document.getElementById("c").focus();
    await userEvent.keyboard("ger{Enter}");
    await settle();
    expect([document.getElementById("c").value, hidden.value]).toEqual(["Germany", "de"]);
  });

  test("A form reset goes back to the first value, also when the app changes what it is told", async () => {
    APPS[fw]("Autocomplete", { id: "q", label: "Search", value: "", suggestions: [] }, { onChange: (s, value) => ({ value: value.toUpperCase() }) });
    const input = document.getElementById("q");
    const form = inForm(input);
    input.focus();
    await userEvent.keyboard("abc");
    await settle();
    expect(input.value.toUpperCase()).toBe("ABC");
    form.reset();
    await settle();
    expect(input.value).toBe("");
  });

  test("Combobox: Enter without a match closes the list; while results load it keeps the text and sends nothing", async () => {
    const app = APPS[fw]("Combobox", { id: "c", label: "Country", name: "country", options: COUNTRIES, value: "de" });
    await settle();
    const input = document.getElementById("c");
    let sent = 0;
    const form = inForm(input);
    form.append(Object.assign(document.createElement("button"), { textContent: "Send" }));
    form.addEventListener("submit", event => { event.preventDefault(); sent++; });
    input.focus();
    await userEvent.keyboard("xyz{Enter}");
    await settle();
    expect([input.value, input.getAttribute("aria-expanded"), sent]).toEqual(["Germany", "false", 1]);
    await app.set({ loading: true, options: [] });
    await userEvent.fill(input, "ber");
    await userEvent.keyboard("{Enter}");
    await settle();
    expect([input.value, sent]).toEqual(["ber", 1]);
  });

  test("The clear button goes when a form reset empties the field", async () => {
    APPS[fw]("TextField", { id: "t", label: "Name", clearLabel: "Clear {label}" });
    const input = document.getElementById("t");
    const form = inForm(input);
    input.focus();
    await userEvent.keyboard("hello");
    await settle();
    expect(button("Clear Name").hidden).toBe(false);
    form.reset();
    await settle();
    expect([input.value, button("Clear Name").hidden]).toEqual(["", true]);
  });

  test("A key held on Remove does not open the file picker", async () => {
    let clicks = 0;
    APPS[fw]("FileUpload", { label: "Add files", removable: true, files: [{ id: "a", name: "a.txt", state: "done" }] }, { onRemove: () => ({ files: [] }) });
    document.querySelector(".jn-upload__input").addEventListener("click", event => { event.preventDefault(); clicks++; });
    button("Remove a.txt").focus();
    await userEvent.keyboard("{Enter>4/}");
    await settle();
    expect(document.activeElement).toBe(document.querySelector(".jn-upload__input"));
    expect(clicks).toBe(0);
  });

  test("A row opened in a Drawer leaves the table as it was, and closing gives the focus back to the row", async () => {
    const all = Array.from({ length: 60 }, (_, i) => ({ id: i + 1, name: `Row ${String(i + 1).padStart(2, "0")}`, href: `/rows/${i + 1}` }));
    const pageOf = page => all.slice((page - 1) * 30, page * 30);
    let drawer;
    const table = APPS[fw]("Table", { id: "rows", caption: "Rows", stickyHeader: true, rowHref: "href", columns: [{ key: "name", label: "Name", sortable: true }], rows: pageOf(1) },
      { onOpen: (_, href) => { opened.push(href); drawer.set({ open: true }); return {}; } });
    const opened = [];
    drawer = APPS[fw]("Drawer", { id: "d", title: "Row", side: "end", open: false }, { onClose: () => ({ open: false }) });
    await table.set({ rows: pageOf(2) });
    await settle();
    await userEvent.click(button("Name"));
    await userEvent.click(button("Name")); // descending: 60 to 31
    const link = [...document.querySelectorAll(".jn-table__link")].find(a => a.textContent === "Row 35");
    link.focus();
    const region = document.querySelector(".jn-table");
    const before = [region.scrollTop, document.querySelector(".jn-table__link").textContent];
    expect(before[0]).toBeGreaterThan(0);
    expect(before[1]).toBe("Row 60");
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(opened).toEqual(["/rows/35"]);
    expect(document.querySelector("dialog").open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await settle();
    expect(document.querySelector("dialog").open).toBe(false);
    expect(document.activeElement).toBe(link);
    expect([region.scrollTop, document.querySelector(".jn-table__link").textContent]).toEqual(before);
  });

  test("A row keeps its link when a new value sorts it elsewhere, so a Drawer gives the focus back to that row", async () => {
    const columns = [{ key: "name", label: "Name" }];
    const rows = ["Ana", "Bob", "Cy"].map((name, i) => ({ name, href: `/p/${i}` }));
    const table = APPS[fw]("Table", { id: "people", caption: "People", rowHref: "href", columns, rows, sort: { key: "name", direction: "ascending" } });
    await settle();
    const link = [...document.querySelectorAll(".jn-table__link")][1];
    await table.set({ rows: [rows[0], { name: "Zed", href: "/p/1" }, rows[2]] });
    await settle();
    expect([...document.querySelectorAll(".jn-table__link")].map(a => a.textContent)).toEqual(["Ana", "Cy", "Zed"]);
    expect([link.isConnected, link.textContent]).toEqual([true, "Zed"]);
  });

  test.skipIf(fw === "svelte")("A router's link does not leave the page when the app shows the row itself", async () => {
    const went = [], opened = [];
    const go = event => { if (event.defaultPrevented) return; event.preventDefault(); went.push(event.currentTarget.getAttribute("href")); };
    // Like React Router: the given onClick first. Like Vue Router: its own handler first, the given one is an attribute.
    React.setLink(({ onClick, ...rest }) => e("a", { ...rest, onClick: event => { onClick?.(event); go(event); } }));
    Vue.setLink({ setup: (_, { slots }) => () => h("a", { onClick: go }, slots.default?.()) });
    cleanup.push(() => { React.setLink(null); Vue.setLink(null); });
    APPS[fw]("Table", { id: "rows", caption: "Rows", rowHref: "href", columns: [{ key: "name", label: "Name" }], rows: [{ name: "One", href: "/one" }] }, { onOpen: (_, href) => { opened.push(href); return {}; } });
    await settle();
    await userEvent.click(document.querySelector(".jn-table__link"));
    expect([opened, went]).toEqual([["/one"], []]);
  });

  test("A row's link keeps what the browser does with Ctrl, and without a handler", async () => {
    let opened = 0;
    const props = { id: "rows", caption: "Rows", rowHref: "href", columns: [{ key: "name", label: "Name" }], rows: [{ name: "One", href: "#one" }] };
    const press = init => {
      const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...init });
      let kept;
      window.addEventListener("click", e => { kept = !e.defaultPrevented; e.preventDefault(); }, { once: true });
      document.querySelector(".jn-table__link").dispatchEvent(event);
      return kept;
    };
    const app = APPS[fw]("Table", props, { onOpen: () => { opened++; return {}; } });
    await settle();
    expect([press({ ctrlKey: true }), press({ metaKey: true }), opened]).toEqual([true, true, 0]);
    expect(press({})).toBe(false);
    await settle();
    expect(opened).toBe(1);
    if (fw === "svelte") return; // its harness always passes every handler
    await app.gone();
    APPS[fw]("Table", props);
    await settle();
    expect(press({})).toBe(true);
  });

  test("A key held on Retry does not go on to Remove", async () => {
    let removed = 0;
    APPS[fw]("FileUpload", { label: "Add files", removable: true, files: [{ id: "a", name: "a.txt", state: "failed" }] }, {
      onRemove: () => { removed++; return {}; }, onRetry: s => ({ files: s.files.map(f => ({ ...f, state: "uploading" })) }),
    });
    button("Retry a.txt").focus();
    await userEvent.keyboard("{Enter>4/}");
    await settle();
    expect(document.activeElement).toBe(button("Remove a.txt"));
    expect(removed).toBe(0);
  });
});

test("React StrictMode, which runs effects twice, leaves an open dialog open", async () => {
  let closed = 0;
  APPS.react("Dialog", { id: "d", title: "Rename", open: true }, { onClose: () => { closed++; return {}; } }, x => e(StrictMode, null, x));
  await settle();
  expect(document.querySelector("dialog").open).toBe(true);
  expect(closed).toBe(0);
});

test.each([["TextField", {}], ["PasswordField", {}], ["HoldButton", { children: "Delete" }], ["Dialog", { title: "Rename" }], ["FileUpload", {}]])("React %s hands out its ref", (name, props) => {
  const ref = createRef(), seen = [];
  APPS.react(name, { id: "r", label: "Text", ...props, ref });
  APPS.react(name, { id: "s", label: "Text", ...props, ref: node => { seen.push(node); } });
  expect(ref.current).toBe(document.querySelector("#r"));
  expect(seen).toEqual([document.querySelector("#s")]);
});

test("Combobox chips keep the form they belong to when they are drawn again (server-rendered)", async () => {
  const root = div(`<form id="outer"></form><div class="jn-field jn-combobox" data-multiple="" data-name="tag"><label for="k">Tags</label><ul class="jn-combobox__chosen"><li><button type="button" class="jn-combobox__chip" data-value="a">A</button><input type="hidden" name="tag" value="a" form="outer"></li></ul><div class="jn-combobox__box"><input id="k" class="jn-combobox__input" role="combobox" form="outer"><div class="jn-combobox__popup" hidden><ul class="jn-combobox__list" role="listbox"><li id="k-0" role="option" data-value="a">A</li><li id="k-1" role="option" data-value="b">B</li></ul></div></div></div>`);
  const enhanced = enhance(root);
  cleanup.push(() => enhanced.destroy());
  document.getElementById("k").focus();
  await userEvent.keyboard("b{Enter}");
  expect(new FormData(document.getElementById("outer")).getAll("tag")).toEqual(["a", "b"]);
});

test("Tabs inside Tabs keep their own selection (server-rendered)", () => {
  const tabs = (id, panels) => `<div class="jn-tabs" id="${id}"><div class="jn-tabs__list" role="tablist">${panels.map((_, i) => `<button role="tab" id="${id}-t${i}" data-value="${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${id}${i}</button>`).join("")}</div>${panels.map((p, i) => `<div role="tabpanel" id="${id}-p${i}"${i ? " hidden" : ""}>${p}</div>`).join("")}</div>`;
  const root = div(tabs("outer", [tabs("inner", ["one", "two"]), "other"]));
  const enhanced = enhance(root);
  cleanup.push(() => enhanced.destroy());
  document.getElementById("inner-t1").click();
  document.getElementById("outer-t1").click();
  document.getElementById("outer-t0").click();
  expect(document.getElementById("inner-t1").getAttribute("aria-selected")).toBe("true");
  expect(document.getElementById("inner-p1").hidden).toBe(false);
});

test("Of two action bars the taller one counts, and one that goes leaves the other's room", async () => {
  const room = () => document.documentElement.style.getPropertyValue("--jn-action-room");
  const bar = px => { const el = document.createElement("div"); el.style.height = `${px}px`; div().append(el); return watchActionBar(el); };
  const first = bar(60), second = bar(140);
  await settle();
  expect(room()).toBe("140px");
  first();
  expect(room()).toBe("140px");
  second();
  expect(room()).toBe("");
});
