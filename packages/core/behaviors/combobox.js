// Combobox: a text field that filters a list of options as you type (APG combobox with a listbox popup).
// createCombobox(root, { onChange, onSearch }) takes a .jn-combobox. Focus stays in the field; the
// active option is aria-activedescendant. Typing opens the list, shows the options whose label contains
// the text (data-filter="off" leaves filtering to the app, e.g. when it loads results) and makes the
// first one active. ArrowDown/ArrowUp open the list and move (wrapping), Alt+ArrowDown only opens it,
// Enter or a click picks the active option, Escape closes the list (and clears the text when it is
// already closed). A status line (texts in data-text-results, -one, -none, -loading) says how many results there are, that nothing matched, or that results
// are loading (aria-busy on the list).
// One choice: the field shows the chosen label, onChange gets the value. Several (data-multiple): the
// chosen values are chips before the field; picking toggles one, the list stays open, onChange gets the
// new array. A chip's button or Backspace in the empty field removes one, and the status line says so.
// value is controlled: the app renders the chips (and the chosen value) from what onChange reports.
// Emptying the field and leaving it clears a single choice (onChange gets "").
import { fill } from "./chips.js";
import { isComposing } from "./keys.js";

export const COMBOBOX_TEXTS = { results: "{count} results", one: "1 result", none: "No results", loading: "Loading…", remove: "Remove {label}", removed: "{label} removed" };

// Indexes of the options whose label contains the query (case and accents ignored), in their order.
const fold = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function matchOptions(labels, query = "") {
  const q = fold(query.trim());
  return labels.map((l, i) => [fold(l), i]).filter(([l]) => !q || l.includes(q)).map(([, i]) => i);
}

export function statusText(count, { loading = false, texts = COMBOBOX_TEXTS } = {}) {
  const t = { ...COMBOBOX_TEXTS, ...texts };
  if (loading) return t.loading;
  if (count === 0) return t.none;
  return count === 1 ? fill(t.one, { count }) : fill(t.results, { count });
}

export function createCombobox(root, { onChange = () => {}, onSearch = () => {} } = {}) {
  const input = root.querySelector(".jn-combobox__input");
  const popup = root.querySelector(".jn-combobox__popup");
  const list = root.querySelector(".jn-combobox__list");
  const status = root.querySelector(".jn-combobox__status");
  const note = root.querySelector(".jn-combobox__note");
  if (!input || !list) return { refresh() {}, destroy() {} };
  const multiple = root.hasAttribute("data-multiple");
  const d = root.dataset;
  const texts = () => ({ results: d.textResults ?? COMBOBOX_TEXTS.results, one: d.textOne ?? COMBOBOX_TEXTS.one,
    none: d.textNone ?? COMBOBOX_TEXTS.none, loading: d.textLoading ?? COMBOBOX_TEXTS.loading,
    removed: d.textRemoved ?? COMBOBOX_TEXTS.removed });
  const listeners = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); listeners.push([el, type, fn, opts]); };
  let open = false, active = null, said = null;

  const options = () => [...list.querySelectorAll('[role="option"]')];
  const shown = () => options().filter(o => !o.hidden);
  const loading = () => list.getAttribute("aria-busy") === "true";
  const label = o => o.textContent.trim();
  const chosen = () => (multiple ? [...root.querySelectorAll(".jn-combobox__chip")].map(c => c.dataset.value) : root.dataset.value ?? "");

  const filter = () => {
    const all = options();
    // With one choice the field shows the chosen label: until the user types, all options are shown.
    const query = !multiple && input.value === chosenLabel() ? "" : input.value;
    const keep = new Set(root.dataset.filter === "off" ? all.map((_, i) => i) : matchOptions(all.map(label), query));
    all.forEach((o, i) => { o.hidden = !keep.has(i); });
    if (active && active.hidden) setActive(null);
  };
  const report = () => {
    const count = shown().length;
    const text = said ?? (open ? statusText(count, { loading: loading(), texts: texts() }) : "");
    if (status && status.textContent !== text) status.textContent = text;
    if (note) { note.textContent = loading() ? texts().loading : count ? "" : texts().none; note.hidden = !open || !note.textContent; }
  };
  const marks = () => {
    const values = chosen();
    for (const o of options()) {
      const on = multiple ? values.includes(o.dataset.value) : o === active;
      o.setAttribute("aria-selected", String(on));
    }
  };
  function setActive(option) {
    active?.removeAttribute("data-active");
    active = option;
    if (option) { option.setAttribute("data-active", ""); input.setAttribute("aria-activedescendant", option.id); option.scrollIntoView?.({ block: "nearest" }); }
    else input.removeAttribute("aria-activedescendant");
    marks();
  }
  const show = () => {
    if (open) return;
    said = null;
    open = true; popup.hidden = false; input.setAttribute("aria-expanded", "true");
    filter(); report();
  };
  const hide = () => {
    if (!open) return;
    open = false; popup.hidden = true; input.setAttribute("aria-expanded", "false");
    setActive(null); report();
  };
  // Text the script puts in the field is a new search too, so an app that loads results stays in step.
  const setText = text => { if (input.value === text) return; input.value = text; onSearch(text); };
  const say = text => { said = text; if (status) status.textContent = text; };
  const remove = value => {
    const chip = [...root.querySelectorAll(".jn-combobox__chip")].find(c => c.dataset.value === value);
    onChange(chosen().filter(v => v !== value));
    say(fill(texts().removed, { label: chip?.textContent.trim() || value }));
  };
  const chosenLabel = () => {
    const o = options().find(x => x.dataset.value === root.dataset.value);
    return o ? label(o) : root.dataset.label ?? "";
  };
  const move = step => {
    const items = shown();
    if (!items.length) return;
    const i = items.indexOf(active);
    setActive(items[i < 0 ? (step > 0 ? 0 : items.length - 1) : (i + step + items.length) % items.length]);
  };
  const pick = option => {
    const value = option.dataset.value;
    if (multiple) {
      const values = chosen();
      const next = values.includes(value) ? values.filter(v => v !== value) : [...values, value];
      setText("");
      filter(); report();
      onChange(next);
      queueMicrotask(marks);
    } else {
      root.dataset.value = value;
      root.dataset.label = label(option);
      input.value = label(option);
      hide();
      onChange(value);
    }
  };

  on(input, "input", () => {
    said = null;
    show(); filter();
    const first = input.value.trim() ? shown()[0] ?? null : null;
    setActive(first); report();
    onSearch(input.value);
  });
  on(input, "click", () => { if (!open) show(); });
  on(input, "keydown", event => {
    if (isComposing(event)) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      show();
      if (!event.altKey) move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      if (open && active) { event.preventDefault(); pick(active); }
    } else if (event.key === "Escape") {
      if (open) { event.preventDefault(); hide(); if (!multiple) setText(chosenLabel()); }
      else if (input.value) { event.preventDefault(); setText(""); }
    } else if (event.key === "Backspace" && multiple && !input.value) {
      const values = chosen();
      if (values.length) remove(values.at(-1));
    }
  });
  // A press on an option keeps focus in the field; the click picks it.
  on(list, "pointerdown", event => { if (event.target.closest('[role="option"]')) event.preventDefault(); });
  on(list, "click", event => { const o = event.target.closest('[role="option"]'); if (o) { pick(o); input.focus(); } });
  on(root, "click", event => {
    const chip = event.target.closest(".jn-combobox__chip");
    if (!chip) return;
    remove(chip.dataset.value);
    input.focus();
  });
  on(root, "focusout", event => {
    if (root.contains(event.relatedTarget)) return;
    hide();
    if (multiple) return;
    // An emptied field clears an optional choice; any other text goes back to the chosen label.
    if (!input.value.trim() && root.dataset.value) {
      root.dataset.value = ""; delete root.dataset.label;
      onChange("");
    } else setText(chosenLabel());
  });

  return {
    // After the app changed options, value or loading: filter, marks and status again.
    refresh() {
      // The active option may be gone (new results) or have a new id (a framework reused its node).
      if (active && (!active.isConnected || !list.contains(active))) setActive(null);
      if (open) filter(); else options().forEach(o => { o.hidden = false; });
      if (active) input.setAttribute("aria-activedescendant", active.id);
      if (open && !active && input.value.trim()) setActive(shown()[0] ?? null);
      marks(); report();
      if (!multiple && document.activeElement !== input) input.value = chosenLabel();
    },
    destroy() { for (const [el, type, fn, opts] of listeners) el.removeEventListener(type, fn, opts); },
  };
}
