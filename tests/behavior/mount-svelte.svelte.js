// Svelte mount: props live in a $state object, so the component's writes to bindable props
// (value, open) and the test's changes both flow through it.
import { createRawSnippet, mount, unmount, flushSync } from "svelte";
import * as Svelte from "@joinery/svelte";

export function mountSvelte(name, { props, text }, record, target) {
  const state = $state({ ...props });
  const handlers = {
    onclick: () => record("click"),
    onconfirm: () => record("confirm"),
    onchange: value => record("change", value),
    onclose: () => { state.open = false; record("close"); },
  };
  const all = new Proxy(state, {
    get: (t, k) => (k === "children" && text ? createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))
      : k in handlers ? handlers[k] : t[k]),
    has: (t, k) => k in t || k in handlers || (k === "children" && !!text),
    ownKeys: t => [...new Set([...Reflect.ownKeys(t), ...Object.keys(handlers), ...(text ? ["children"] : [])])],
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
