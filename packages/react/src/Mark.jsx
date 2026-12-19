import { cx } from "./cx.js";

/** The marker: highlights the one thing a reader must not miss. */
export function Mark({ className, children, ...rest }) {
  return <mark {...rest} className={cx("jn-mark", className)}>{children}</mark>;
}
