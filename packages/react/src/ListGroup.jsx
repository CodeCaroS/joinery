import { createElement } from "react";
import { AppLink } from "./AppLink.jsx";
import { cx } from "./cx.js";

/**
 * List group: heading (level 2 to 4) with the number of items, the rows (children: ListRow), and with moreHref a
 * link to all of them when only some are shown.
 */
export function ListGroup({ title, count, level = 2, moreHref, moreLabel = "Show all", className, children, ...rest }) {
  const h = `h${Math.min(4, Math.max(2, Number(level) || 2))}`;
  return (
    <section {...rest} className={cx("jn-group", className)}>
      {createElement(h, { className: "jn-group__title" }, title, " ", count !== undefined && count !== null ? <span className="jn-group__count">{count}</span> : null)}
      <ul className="jn-group__list">{children}</ul>
      {moreHref && <AppLink className="jn-group__more" href={moreHref}>{count !== undefined && count !== null ? `${moreLabel} ${count}` : moreLabel}</AppLink>}
    </section>
  );
}
