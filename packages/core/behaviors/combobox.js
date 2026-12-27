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
// The app's value wins: refresh(value) shows it also while the field has the focus, so an app that empties a
// search after submit, or keeps a picked option out of the field, sees what it set. A form sends the value,
// not the label: a hidden input (.jn-combobox__value) follows a single choice, and each chip has its own.
// Emptying the field and leaving it clears a single choice (onChange gets "").
// Free text (data-free, Autocomplete): the text is the value and the options are only suggestions. onChange
// gets the text as it is typed and the suggestion taken; Escape closes the list and keeps the text (and
// clears it when the list is already closed); leaving the field keeps it; the part of each suggestion that
// matches is marked (highlight-matches.js); Enter without an active suggestion submits the form as usual.
import { fill } from "./chips.js";
import { highlightMatches } from "./highlight-matches.js";
import { onReset } from "./field.js";
import { isComposing } from "./keys.js";

export const COMBOBOX_TEXTS = { results: "{count} results", one: "1 result", none: "No results", loading: "Loading…", remove: "Remove {label}", removed: "{label} removed" };
export const AUTOCOMPLETE_TEXTS = { results: "{count} suggestions", one: "1 suggestion", none: "No suggestions", loading: "Loading…" };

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
  const hidden = root.querySelector(":scope > .jn-combobox__value");
  const multiple = root.hasAttribute("data-multiple");
  const free = root.hasAttribute("data-free");
  let marked = null;
  const d = root.dataset;
  const texts = () => ({ results: d.textResults ?? COMBOBOX_TEXTS.results, one: d.textOne ?? COMBOBOX_TEXTS.one,
    none: d.textNone ?? COMBOBOX_TEXTS.none, loading: d.textLoading ?? COMBOBOX_TEXTS.loading,
    removed: d.textRemoved ?? COMBOBOX_TEXTS.removed });
  const listeners = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); listeners.push([el, type, fn, opts]); };
  let open = false, active = null, said = null;
  // known: the value this field stands for. A framework writes data-value itself before it calls refresh.
  let known = root.dataset.value ?? "";
  let given = known; // the app's value at the last refresh
  let answered; // what the app last passed to refresh, undefined while it leaves the value to the field
  let edited = false; // chosen or typed by the user since the start or the last reset
  const recent = new Map(); // free text reported and not answered by the app yet, and when
  let start = { value: known, label: root.dataset.label }; // what a form reset goes back to
  const setValue = value => { known = value; root.dataset.value = value; if (hidden) hidden.value = value; };

  const options = () => [...list.querySelectorAll('[role="option"]')];
  const shown = () => options().filter(o => !o.hidden);
  const loading = () => list.getAttribute("aria-busy") === "true";
  const label = o => o.textContent.trim();
  const chosen = () => (multiple ? [...root.querySelectorAll(".jn-combobox__chip")].map(c => c.dataset.value) : root.dataset.value ?? "");

  const filter = () => {
    const all = options();
    // With one choice the field shows the chosen label: until the user types, all options are shown.
    const query = !free && !multiple && input.value === chosenLabel() ? "" : input.value;
    const keep = new Set(root.dataset.filter === "off" ? all.map((_, i) => i) : matchOptions(all.map(label), query));
    all.forEach((o, i) => { o.hidden = !keep.has(i); });
    if (active && active.hidden) setActive(null);
    // Free text: the typed part of each suggestion is shown quieter, so what the suggestion adds stands out.
    if (free) { marked?.clear(); marked = open ? highlightMatches(list, query, { name: "jn-typed", fold: true }) : null; }
  };
  const report = () => {
    const count = shown().length;
    const text = said ?? (open ? statusText(count, { loading: loading(), texts: texts() }) : "");
    if (status && status.textContent !== text) status.textContent = text;
    if (note) { note.textContent = loading() ? texts().loading : count ? "" : texts().none; note.hidden = !open || !note.textContent; }
    // Free text: the list is out of sight while no suggestion matches (autocomplete.css), so it is not expanded either.
    if (free) input.setAttribute("aria-expanded", String(open && (count > 0 || loading())));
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
    marked?.clear(); marked = null;
    setActive(null); report();
  };
  // Text the script puts in the field is a new search too, so an app that loads results stays in step.
  const setText = text => { if (input.value === text) return; input.value = text; onSearch(text); };
  const say = text => { said = text; if (status) status.textContent = text; };
  const remove = value => {
    const chip = [...root.querySelectorAll(".jn-combobox__chip")].find(c => c.dataset.value === value);
    change(chosen().filter(v => v !== value));
    say(fill(texts().removed, { label: chip?.textContent.trim() || value }));
  };
  if (multiple) start = { value: chosen() };
  let reported = start.value; // with multiple: the choice last reported
  const change = value => { edited = true; if (multiple) reported = value; onChange(value); };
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
      change(next);
      queueMicrotask(marks);
    } else if (free) {
      // Through setText, so an app that loads suggestions on onSearch loads them for the text taken.
      setText(label(option));
      setValue(input.value);
      hide();
      change(input.value);
    } else {
      setValue(value);
      root.dataset.label = label(option);
      input.value = label(option);
      hide();
      change(value);
    }
  };

  on(input, "input", () => {
    said = null;
    show(); filter();
    // Free text: no suggestion becomes active by itself, so Enter keeps what was typed.
    const first = !free && input.value.trim() ? shown()[0] ?? null : null;
    setActive(first); report();
    onSearch(input.value);
    if (free) { recent.delete(input.value); recent.set(input.value, performance.now()); setValue(input.value); change(input.value); }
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
      else if (input.form && !multiple && !free) {
        // Before the form is sent. While results still load, the text is an unfinished search: nothing is sent.
        if (loading() && input.value !== chosenLabel()) event.preventDefault();
        else { hide(); settle(); }
      }
    } else if (event.key === "Escape") {
      // A free-text list with no suggestion is out of sight: the first Escape already clears the text.
      const seen = open && (!free || shown().length > 0 || loading());
      if (seen) { event.preventDefault(); hide(); if (!multiple && !free) setText(chosenLabel()); }
      else if (input.value) { event.preventDefault(); hide(); setText(""); if (free) { setValue(""); change(""); } }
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
  // What is in the field and what a form sends agree again.
  const settle = () => {
    if (multiple || free) return;
    // An emptied field clears an optional choice; any other text goes back to the chosen label.
    if (!input.value.trim() && root.dataset.value) {
      setValue(""); delete root.dataset.label;
      change("");
    } else setText(chosenLabel());
  };
  on(root, "focusout", event => {
    if (root.contains(event.relatedTarget)) return;
    hide();
    settle();
  });
  // A form that is reset: the value the app gave last, or the one the field started with, and the app hears of it.
  const stopReset = onReset(input, () => {
    hide();
    const { value, label: text } = start;
    const differs = String(chosen()) !== String(value);
    if (!multiple) {
      setValue(value);
      if (text) root.dataset.label = text; else delete root.dataset.label;
    }
    input.value = multiple ? "" : free ? value : chosenLabel();
    recent.clear();
    if (differs) change(value);
    edited = false;
  });

  return {
    // After the app changed options, value or loading: filter, marks and status again. value: the app's value,
    // when it has one (undefined: the field keeps its own).
    refresh(value) {
      // An app that had a value and now has none empties the field.
      const gone = value === undefined && answered !== undefined;
      answered = value;
      if (gone) value = multiple ? [] : "";
      if (value !== undefined && multiple) {
        if (String(value ?? []) !== String(reported) && !edited) start = { value: [...(value ?? [])] };
        reported = value ?? [];
      } else if (value !== undefined) {
        const next = value ?? "";
        // Free text is reported with every key. An app may keep its value, or answer late with a text typed a moment
        // ago: that is no wish to change the field, and must not take away what was typed since.
        const stale = free && (next === given || performance.now() - (recent.get(next) ?? -Infinity) < 1000);
        // This text is answered, and so are the older ones: given again, it is a new wish of the app.
        if (recent.has(next)) for (const text of [...recent.keys()]) { recent.delete(text); if (text === next) break; }
        if (next !== known && !stale) {
          recent.clear();
          setValue(next);
          if (!next) delete root.dataset.label;
          input.value = free ? next : chosenLabel();
          if (!edited) start = { value: next, label: root.dataset.label };
        }
        if (root.dataset.value !== known) root.dataset.value = known; // written by the framework
        given = next;
      }
      // A framework that renders again writes the value it started with into the hidden field.
      if (hidden) hidden.value = known;
      // The active option may be gone (new results) or have a new id (a framework reused its node).
      if (active && (!active.isConnected || !list.contains(active))) setActive(null);
      if (open) filter(); else options().forEach(o => { o.hidden = false; });
      if (active) input.setAttribute("aria-activedescendant", active.id);
      if (open && !active && input.value.trim() && !free) setActive(shown()[0] ?? null);
      marks(); report();
      if (free) { if (document.activeElement !== input) input.value = known; }
      else if (!multiple && document.activeElement !== input) input.value = chosenLabel();
    },
    destroy() { stopReset(); marked?.clear(); for (const [el, type, fn, opts] of listeners) el.removeEventListener(type, fn, opts); },
  };
}
