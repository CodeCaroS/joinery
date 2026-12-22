import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { cx } from "./cx.js";
import { IconText, drawIcon } from "./IconText.jsx";

/**
 * Navigation rail. items: [{ href, label, icon?, current? }]. Three to seven top-level destinations.
 * Every item keeps a visible label; icon is optional content above it.
 */
export function NavRail({ label, items, className, ...rest }) {
  return (
    <nav {...rest} className={cx("jn-rail", className)} aria-label={label}>
      <ul className="jn-rail__list">
        {items.map(item => (
          <li key={item.href}>
            <a className="jn-rail__item" href={safeHref(item.href)} aria-current={item.current ? "page" : undefined}>
              {item.icon && <span className="jn-rail__icon" aria-hidden="true">{drawIcon(item.icon)}</span>}
              <span className="jn-rail__label"><IconText icons={item}>{item.label}</IconText></span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
