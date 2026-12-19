import { cx } from "./cx.js";

/** Skip link: the first focusable element of the page; jumps to the element with id target (default "main"). */
export function SkipLink({ target = "main", label = "Skip to content", className, ...rest }) {
  return <a {...rest} className={cx("jn-skip", className)} href={`#${target}`}>{label}</a>;
}
