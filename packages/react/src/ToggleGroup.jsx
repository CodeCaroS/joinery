import { useState } from "react";
import { toggleItemFromKey, toggleValue, tabStop } from "@codecaros/joinery-core/behaviors/toggle-group.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * ToggleGroup: a toolbar of toggle buttons that are each on or off (Bold, Italic, Underline). label names
 * the toolbar. items: [{ value, label }], with { separator: true } between groups. value is the array of
 * pressed values; onChange gets the new array. With onChange and value the app holds the state, otherwise
 * the component does. The toolbar is one Tab stop; the arrow keys move between its buttons.
 * One choice out of several is a SegmentedControl (or radio buttons in a form), not this.
 */
export function ToggleGroup({ label, items, value, onChange, className, ...rest }) {
  const [own, setOwn] = useState(value ?? []);
  const [focused, setFocused] = useState();
  const pressed = onChange && value !== undefined ? value : own;
  const order = items.filter(i => !i.separator).map(i => i.value);
  const stop = tabStop(items, focused);
  const toggle = item => { const next = toggleValue(pressed, item, order); setOwn(next); onChange?.(next); };
  const onKeyDown = event => {
    const item = toggleItemFromKey(event, event.currentTarget);
    if (!item) return;
    setFocused(item.dataset.value);
    item.focus();
  };
  return (
    <div {...rest} className={cx("jn-toggle-group", className)} role="toolbar" aria-label={label} onKeyDown={onKeyDown}>
      {items.map((item, i) => item.separator
        ? <div key={`separator-${i}`} className="jn-separator jn-separator--vertical" role="separator" aria-orientation="vertical" />
        : <button key={item.value} type="button" className="jn-toggle-group__item" data-value={item.value}
            aria-pressed={pressed.includes(item.value) ? "true" : "false"} tabIndex={item.value === stop ? 0 : -1}
            onFocus={() => setFocused(item.value)} onClick={() => toggle(item.value)}><IconText icons={item}>{item.label}</IconText></button>)}
    </div>
  );
}
