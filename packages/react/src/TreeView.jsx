import { useState } from "react";
import { treeAction, treeTabStop, initialExpanded } from "@codecaros/joinery-core/behaviors/tree.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * TreeView (APG tree pattern): nested items that open and close, one of them selected, such as folders.
 * id prefixes the item ids; label names the tree. items: [{ value, label, children?, expanded? }]; values
 * become part of ids, so keep them id-safe. value is the selected item; onChange gets the new one (with
 * onChange and value the app holds it). onToggle({ value, open }) reports opening and closing. One Tab stop;
 * the arrow keys move, open and close; a click selects an item and opens or closes it.
 * Nested lists of links are enough for site navigation; a tree is for choosing inside an app.
 */
export function TreeView({ id, label, items, value, density = "default", onChange, onToggle, className, ...rest }) {
  const [expanded, setExpanded] = useState(() => initialExpanded(items));
  const [own, setOwn] = useState(value);
  const [focused, setFocused] = useState();
  const selected = onChange && value !== undefined ? value : own;
  const stop = treeTabStop(items, expanded, focused, selected);
  const toggle = (v, open) => {
    setExpanded(s => { const next = new Set(s); if (open) next.add(v); else next.delete(v); return next; });
    onToggle?.({ value: v, open });
  };
  const select = v => { setOwn(v); if (v !== selected) onChange?.(v); };
  const onKeyDown = event => {
    const a = treeAction(event, event.currentTarget);
    if (!a) return;
    if (a.focus) { setFocused(a.focus.dataset.value); a.focus.focus(); }
    if (a.open) toggle(a.open.dataset.value, true);
    if (a.close) toggle(a.close.dataset.value, false);
    if (a.select) select(a.select.dataset.value);
  };
  const node = item => {
    const parent = !!item.children?.length, open = expanded.has(item.value);
    const own = event => event.target.closest('[role="treeitem"]') === event.currentTarget;
    // A click counts on the item's own row, not on the indent of its children.
    const row = event => event.target.closest(".jn-tree__label")?.parentElement === event.currentTarget;
    return (
      <li key={item.value} className="jn-tree__item" role="treeitem" id={`${id}-${item.value}`} data-value={item.value}
        aria-labelledby={`${id}-${item.value}-label`} aria-expanded={parent ? String(open) : undefined}
        aria-selected={item.value === selected ? "true" : "false"} tabIndex={item.value === stop ? 0 : -1}
        onFocus={event => { if (own(event)) setFocused(item.value); }}
        onClick={event => { if (!row(event)) return; select(item.value); if (parent) toggle(item.value, !open); }}>
        <span className="jn-tree__label" id={`${id}-${item.value}-label`}><IconText icons={item}>{item.label}</IconText></span>
        {parent && <ul className="jn-tree__group" role="group" hidden={!open}>{item.children.map(node)}</ul>}
      </li>
    );
  };
  return <ul {...rest} className={cx("jn-tree", density !== "default" && `jn-tree--${density}`, className)} role="tree" aria-label={label} onKeyDown={onKeyDown}>{items.map(node)}</ul>;
}
