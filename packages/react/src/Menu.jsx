import { useEffect, useRef } from "react";
import { createMenu } from "@codecaros/joinery-core/behaviors/menu.js";
import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";
import { IconText } from "./IconText.jsx";

/**
 * Menu: a button that opens a list of actions (APG menu button), or with context a context menu that opens
 * at the pointer on a right click or a long press in its children. items: { value, label, shortcut?,
 * danger?, disabled? }, { separator: true } or { group: "Label", items: [...] }. Arrow keys, Home/End and
 * a first letter move; Enter, Space or a click picks: onSelect gets the value, the menu closes and focus
 * goes back. To pick a value that stays shown, use Select; to search and run commands, CommandMenu.
 */
export function Menu({ id, label, items = [], variant = "secondary", context = false, iconStart, iconEnd, apple, onSelect, className, children, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const select = useRef(onSelect);
  select.current = onSelect;
  const mac = apple ?? isApple();
  useEffect(() => {
    const menu = createMenu(ref.current, { onSelect: value => select.current?.(value) });
    return () => menu.destroy();
  }, []);
  const entry = (item, key) => {
    if (item.separator) return <div key={key} className="jn-menu__separator" role="separator" />;
    if (item.group) {
      const gid = `${id}-${key}`;
      return (
        <div key={key} className="jn-menu__group" role="group" aria-labelledby={gid}>
          <div className="jn-menu__heading" id={gid} role="presentation">{item.group}</div>
          {item.items.map((child, i) => entry(child, `${key}-${i}`))}
        </div>
      );
    }
    return (
      <button key={key} type="button" className={cx("jn-menu__item", item.danger && "jn-menu__item--danger")} role="menuitem" tabIndex={-1}
        data-value={item.value} aria-disabled={item.disabled ? "true" : undefined}
        aria-keyshortcuts={item.shortcut ? ariaKeyShortcuts(item.shortcut, { apple: mac }) : undefined}>
        <span className="jn-menu__label"><IconText icons={item}>{item.label}</IconText></span>
        {item.shortcut && <kbd className="jn-kbd" aria-hidden="true">{formatShortcut(item.shortcut, { apple: mac })}</kbd>}
      </button>
    );
  };
  return (
    <div {...rest} ref={refs} className={cx("jn-menu", context && "jn-menu--context", className)}>
      {context
        ? <div className="jn-menu__area" tabIndex={0} role="group" aria-label={label} aria-keyshortcuts="Shift+F10">{children}</div>
        : (
          <button type="button" className={cx("jn-button", `jn-button--${variant}`, "jn-menu__button")} popoverTarget={id}
            aria-haspopup="menu" aria-expanded="false" aria-controls={id}>
            <span className="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{label}</IconText></span>
          </button>
        )}
      <div id={id} className="jn-menu__list" role="menu" aria-label={label} popover="auto">
        {items.map((item, i) => entry(item, `g${i}`))}
      </div>
    </div>
  );
}
