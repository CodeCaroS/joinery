import { badgeShown, badgeSpoken } from "@codecaros/joinery-core/behaviors/badge.js";
import { cx } from "./cx.js";

/**
 * Badge: a count or a dot inside another element, e.g. <a>Inbox <Badge count={3} label="unread" /></a>.
 * The number shown is capped at max ("99+"); the full count and label are read as part of the element's
 * name. Nothing is rendered at 0, unless dot asks for a dot (then label says what is new).
 */
export function Badge({ count = 0, max = 99, label, dot = false, className, ...rest }) {
  if (count > 0) {
    return (
      <span {...rest} className={cx("jn-badge", className)}>
        <span aria-hidden="true">{badgeShown(count, max)}</span>
        <span className="jn-sr">{badgeSpoken(count, label)}</span>
      </span>
    );
  }
  if (!dot) return null;
  return <span {...rest} className={cx("jn-badge", "jn-badge--dot", className)}><span className="jn-sr">{label}</span></span>;
}
