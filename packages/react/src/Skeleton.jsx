import { cx } from "./cx.js";

/**
 * Skeleton: grey placeholder blocks in the shape of content that is loading for the first time. Static, hidden
 * from screen readers; the region that loads carries aria-busy. lines: text lines, media: a block above them.
 * label ("Loading videos") makes it a status that says those words, so a screen reader hears that something loads.
 */
export function Skeleton({ lines = 3, media = false, label, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-skeleton", className)} {...(label ? { role: "status" } : { "aria-hidden": "true" })}>
      {label && <span className="jn-sr">{label}</span>}
      {media && <span className="jn-skeleton__media"></span>}
      {Array.from({ length: lines }, (_, i) => <span key={i} className="jn-skeleton__line"></span>)}
    </div>
  );
}
