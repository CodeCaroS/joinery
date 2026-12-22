import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * Breadcrumbs: the current page and its ancestors in the hierarchy, starting at home. items: [{ href, label }],
 * the last one is the current page: shown as text with aria-current, never as a link.
 */
export function Breadcrumbs({ label = "Breadcrumb", items, className, ...rest }) {
  const last = items.length - 1;
  return (
    <nav {...rest} className={cx("jn-crumbs", className)} aria-label={label}>
      <ol className="jn-crumbs__list">
        {items.map((item, i) => (
          <li key={item.href ?? item.label} className="jn-crumbs__item">
            {i === last
              ? <span className="jn-crumbs__current" aria-current="page"><IconText icons={item}>{item.label}</IconText></span>
              : <a className="jn-crumbs__link" href={safeHref(item.href)}><IconText icons={item}>{item.label}</IconText></a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
