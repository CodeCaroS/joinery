// Mounts a joinery component in a real DOM in React, Vue, Svelte or Jinja, with the same props,
// and reports its events under one name each: click, confirm, change, close.
// Like an app would, the harness keeps controlled state: change updates value, close sets open to false.
import { createElement, useState, act } from "react";
import { createRoot } from "react-dom/client";
import { createApp, h, reactive, nextTick } from "vue";
import * as React from "@codecaros/joinery-react";
import * as Vue from "@codecaros/joinery-vue";
import { inject } from "vitest";
import { enhance } from "@codecaros/joinery-core/behaviors/enhance.js";
import { mountSvelte } from "./mount-svelte.svelte.js";
import { jinjaKey } from "./jinja-key.js";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Events that end a dialog or toast (cancel, run, undo, expire) close it, like an app would; the rest are only recorded.
// A ToastStack's expire carries an id: the app takes that toast out of its list.
export const ended = (state, id) => ({
  ...state,
  ...("open" in state ? { open: false } : {}),
  ...(id !== undefined && Array.isArray(state.toasts) ? { toasts: state.toasts.filter(t => t.id !== id) } : {}),
});
// Values: a command or file id, or the names of added files joined with ", ".
export const decisions = (record, close) => ({
  onCancel: () => { close(); record("cancel"); },
  onRun: id => { close(); record("run", id); },
  onAdd: files => record("add", files.map(f => f.name).join(", ")),
  onRetry: id => record("retry", id),
  onRemove: id => record("remove", id),
  onMore: () => record("more"),
  onUndo: () => { close(); record("undo"); },
  onExpire: id => { close(id); record("expire", id); },
  onDecide: ids => record("decide", ids.join(", ")),
  onCopy: value => record("copy", value),
  onClear: () => record("clear"),
  onSeek: start => record("seek", start),
  onSort: sort => record("sort", sort),
  onOpen: href => record("open", href),
  onSelect: value => record("select", value),
  onSearch: query => record("search", query),
  onToggle: open => record("toggle", open),
  onMonth: month => record("month", month),
  onSend: text => record("send", text),
});

// An example's child is text or one element ({ tag, text, attrs? }), e.g. the button a Tooltip describes or
// the picture in an AspectRatio.
const childAttrs = child => ({ ...(child.tag === "button" ? { type: "button" } : {}), ...child.attrs });
const VOID = new Set(["img", "input", "br", "hr"]);
const escape = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); // as tests/render.js
export const childHtml = child => `<${child.tag}${Object.entries(childAttrs(child)).map(([k, v]) => ` ${k}="${escape(v)}"`).join("")}>${VOID.has(child.tag) ? "" : `${escape(child.text ?? "")}</${child.tag}>`}`;
const modelKey = state => ("checked" in state ? "checked" : "value");

function mountReact(name, { props, text, child }, record, target) {
  let setOuter, current = props;
  function Harness() {
    const [state, setState] = useState(props);
    setOuter = setState;
    current = state;
    return createElement(React[name], {
      ...state,
      onClick: () => record("click"),
      onConfirm: () => { setState(s => ("open" in s ? { ...s, open: false } : s)); record("confirm"); },
      // React's TextField passes the input event; every other change passes the new value.
      // A component without a value of its own (ThemeSwitch) only reports.
      onChange: arg => {
        const value = arg?.target ? arg.target.value : arg;
        setState(s => (modelKey(s) in s ? { ...s, [modelKey(s)]: value } : s));
        record("change", value);
      },
      onClose: () => { setState(s => ({ ...s, open: false })); record("close"); },
      ...decisions(record, id => setState(s => ended(s, id))),
    }, child ? createElement(child.tag, childAttrs(child), child.text ?? undefined) : text);
  }
  const root = createRoot(target);
  act(() => root.render(createElement(Harness)));
  return {
    set(key, value) { act(() => setOuter(s => ({ ...s, [key]: value }))); },
    get: key => current[key],
    destroy() { act(() => root.unmount()); },
  };
}

function mountVue(name, { props, text, child }, record, target) {
  const state = reactive({ ...props });
  const app = createApp({
    render: () => {
      const p = { ...state };
      // Components with v-model take the value as modelValue.
      const key = modelKey(p);
      if (key in p && Vue[name].props?.modelValue) { p.modelValue = p[key]; delete p[key]; }
      return h(Vue[name], {
        ...p,
        onClick: () => record("click"),
        onConfirm: () => { if ("open" in state) state.open = false; record("confirm"); },
        "onUpdate:modelValue": value => { state[modelKey(state)] = value; record("change", value); },
        onClose: () => { state.open = false; record("close"); },
        ...decisions(record, id => { Object.assign(state, ended(state, id)); }),
        // Components that emit a plain "change" (Pagination) rather than v-model.
        ...([].concat(Vue[name].emits ?? []).includes("change") ? { onChange: value => record("change", value) } : {}),
      }, child ? { default: () => h(child.tag, childAttrs(child), child.text ?? undefined) } : text ? { default: () => text } : undefined);
    },
  });
  app.mount(target);
  return {
    async set(key, value) { state[key] = value; await nextTick(); },
    get: key => state[key],
    destroy() { app.unmount(); },
  };
}

// Jinja: the HTML comes from the macros (rendered in Node by jinja-setup.js), the behavior from
// enhance() in @codecaros/joinery-core/behaviors/enhance.js, the events from "joinery:<name>".
const EVENTS = ["click", "confirm", "change", "close", "cancel", "run", "add", "retry", "remove", "more", "undo", "expire", "decide", "copy", "clear", "seek", "sort", "open", "select", "search", "toggle", "month", "send"];
function mountJinja(name, example, record, target) {
  const html = inject("jinja")[jinjaKey(name, example)];
  if (html === undefined) throw new Error(`no Jinja rendering for ${name}; is it mounted by a "Given the ${name} with:" step?`);
  target.innerHTML = html;
  const state = { ...example.props };
  const listeners = EVENTS.map(type => [`joinery:${type}`, event => {
    let value = event.detail;
    if (type === "open") event.preventDefault(); // stays on the page, as the frameworks do with a handler
    if (type === "add") value = value.map(f => f.name).join(", ");
    if (type === "decide") value = value.join(", ");
    if (type === "change") state[modelKey(state)] = value;
    if (["confirm", "cancel", "run", "undo", "expire"].includes(type)) Object.assign(state, ended(state, type === "expire" ? value : undefined));
    if (type === "close") state.open = false;
    record(type, value);
  }]);
  for (const [type, fn] of listeners) target.addEventListener(type, fn);
  const enhanced = enhance(target);
  const root = target.firstElementChild;
  return {
    // As a framework would get the whole state: a toast opened by the app gets its message with it.
    set(key, value) {
      state[key] = value;
      if (key === "open" && value && state.message !== undefined) root.joinery?.set("message", state.message);
      root.joinery?.set(key, value);
    },
    get: key => root.joinery?.get(key) ?? state[key],
    destroy() { enhanced.destroy(); for (const [type, fn] of listeners) target.removeEventListener(type, fn); target.replaceChildren(); },
  };
}

export const FRAMEWORKS = { react: mountReact, vue: mountVue, svelte: mountSvelte, jinja: mountJinja };

// Components that only make sense inside another element (a ListRow is an <li>) declare it as "parent".
const PARENTS = Object.fromEntries(Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }))
  .filter(el => el.parent).map(el => [el.name, el.parent]));

export async function mountComponent(framework, name, example) {
  const target = document.createElement(PARENTS[name] ?? "div");
  document.body.append(target);
  const events = [];
  const record = (type, value) => events.push({ type, value });
  const handle = FRAMEWORKS[framework](name, example, record, target);
  await new Promise(r => setTimeout(r, 0));
  return {
    target, events,
    set: async (k, v) => { await handle.set(k, v); await new Promise(r => setTimeout(r, 0)); },
    get: k => handle.get(k),
    destroy: () => { handle.destroy(); target.remove(); for (const r of document.querySelectorAll("[data-announcer]")) r.remove(); },
  };
}
