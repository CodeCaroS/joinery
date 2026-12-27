import { cx } from "./cx.js";

/**
 * Action bar: the buttons of a long form or page, kept at the bottom of the window (or of the Dialog it is in)
 * while the content above scrolls. The main action comes first. Put it last inside the form, so its submit
 * button sends the form.
 */
export function ActionBar({ className, children, ...rest }) {
  return <div {...rest} className={cx("jn-actionbar", className)}>{children}</div>;
}
