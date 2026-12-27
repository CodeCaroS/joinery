import { SkipLink } from "./SkipLink.jsx";
import { AppLink } from "./AppLink.jsx";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * App bar: the page header with a skip link, the name linking home (logo optional, decorative), the main
 * navigation (items: [{ href, label, current? }]) and tools at the end (children, e.g. a ThemeSwitch).
 * withBottomBar leaves the navigation out under 600px, for an app that shows it in a BottomBar there.
 * skipTo: id of the main content, null for no skip link. Put it first in <body>.
 */
export function AppBar({ title, home = "/", logo, items = [], navLabel = "Main", skipTo = "main", skipLabel = "Skip to content",
  withBottomBar = false, className, children, ...rest }) {
  return (
    <header {...rest} className={cx("jn-appbar", withBottomBar && "jn-appbar--with-bar", className)}>
      {skipTo && <SkipLink target={skipTo} label={skipLabel} />}
      <AppLink className="jn-appbar__home" href={home}>
        {logo && <span className="jn-appbar__logo" aria-hidden="true">{logo}</span>}
        <span className="jn-appbar__title">{title}</span>
      </AppLink>
      {items.length > 0 && (
        <nav className="jn-appbar__nav" aria-label={navLabel}>
          <ul className="jn-appbar__list">
            {items.map(item => (
              <li key={item.href}><AppLink className="jn-appbar__item" href={item.href} aria-current={item.current ? "page" : undefined}><IconText icons={item}>{item.label}</IconText></AppLink></li>
            ))}
          </ul>
        </nav>
      )}
      {children && <div className="jn-appbar__end">{children}</div>}
    </header>
  );
}
