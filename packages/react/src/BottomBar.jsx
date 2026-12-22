import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { cx } from "./cx.js";
import { IconText, drawIcon } from "./IconText.jsx";

/**
 * Bottom navigation bar for compact windows: three to five top-level destinations in the thumb zone.
 * items: [{ href, label, icon?, current? }]. Every item keeps a visible label. The large-window
 * counterpart is NavRail; show one or the other with .jn-compact-only and .jn-wide-only.
 */
export function BottomBar({ label, items, className, ...rest }) {
  return (
    <nav {...rest} className={cx("jn-bar", className)} aria-label={label}>
      <ul className="jn-bar__list">
        {items.map(item => (
          <li key={item.href}>
            <a className="jn-bar__item" href={safeHref(item.href)} aria-current={item.current ? "page" : undefined}>
              {item.icon && <span className="jn-bar__icon" aria-hidden="true">{drawIcon(item.icon)}</span>}
              <span className="jn-bar__label"><IconText icons={item}>{item.label}</IconText></span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
