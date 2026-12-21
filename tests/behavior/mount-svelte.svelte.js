// Svelte mount: props live in a $state object, so the component's writes to bindable props
// (value, open) and the test's changes both flow through it.
import { createRawSnippet, mount, unmount, flushSync } from "svelte";
import * as Svelte from "@codecaros/joinery-svelte";
import { decisions, childHtml, ended } from "./mount.js";

export function mountSvelte(name, { props, text, child }, record, target) {
  const state = $state({ ...props });
  const handlers = {
    onclick: () => record("click"),
    onconfirm: () => { if ("open" in state) state.open = false; record("confirm"); },
    onchange: value => record("change", value),
    onclose: () => { state.open = false; record("close"); },
    ...Object.fromEntries(Object.entries(decisions(record, id => { Object.assign(state, ended(state, id)); })).map(([k, v]) => [k.toLowerCase(), v])),
  };
  const all = new Proxy(state, {
    get: (t, k) => (k === "children" && child ? createRawSnippet(() => ({ render: () => childHtml(child) }))
      : k === "children" && text ? createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))
      : k in handlers ? handlers[k] : t[k]),
    has: (t, k) => k in t || k in handlers || (k === "children" && !!(text || child)),
    ownKeys: t => [...new Set([...Reflect.ownKeys(t), ...Object.keys(handlers), ...(text || child ? ["children"] : [])])],
    getOwnPropertyDescriptor: (t, k) => ({ enumerable: true, configurable: true, value: all[k] }),
    set: (t, k, v) => { t[k] = v; return true; },
  });
  const app = mount(Svelte[name], { target, props: all });
  flushSync();
  return {
    set(key, value) { state[key] = value; flushSync(); },
    get: key => state[key],
    destroy() { unmount(app); },
  };
}
