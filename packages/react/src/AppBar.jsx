import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { SkipLink } from "./SkipLink.jsx";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * App bar: the page header with a skip link, the name linking home (logo optional, decorative), the main
 * navigation (items: [{ href, label, current? }]) and tools at the end (children, e.g. a ThemeSwitch).
 * skipTo: id of the main content, null for no skip link. Put it first in <body>.
 */
export function AppBar({ title, home = "/", logo, items = [], navLabel = "Main", skipTo = "main", skipLabel = "Skip to content",
  className, children, ...rest }) {
  return (
    <header {...rest} className={cx("jn-appbar", className)}>
      {skipTo && <SkipLink target={skipTo} label={skipLabel} />}
      <a className="jn-appbar__home" href={safeHref(home)}>
        {logo && <span className="jn-appbar__logo" aria-hidden="true">{logo}</span>}
        <span className="jn-appbar__title">{title}</span>
      </a>
      {items.length > 0 && (
        <nav className="jn-appbar__nav" aria-label={navLabel}>
          <ul className="jn-appbar__list">
            {items.map(item => (
              <li key={item.href}><a className="jn-appbar__item" href={safeHref(item.href)} aria-current={item.current ? "page" : undefined}><IconText icons={item}>{item.label}</IconText></a></li>
            ))}
          </ul>
        </nav>
      )}
      {children && <div className="jn-appbar__end">{children}</div>}
    </header>
  );
}
