import { cx } from "./cx.js";

/**
 * Skeleton: grey placeholder blocks in the shape of content that is loading for the first time. Static, hidden
 * from screen readers; the region that loads carries aria-busy. lines: text lines, media: a block above them.
 */
export function Skeleton({ lines = 3, media = false, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-skeleton", className)} aria-hidden="true">
      {media && <span className="jn-skeleton__media"></span>}
      {Array.from({ length: lines }, (_, i) => <span key={i} className="jn-skeleton__line"></span>)}
    </div>
  );
}
