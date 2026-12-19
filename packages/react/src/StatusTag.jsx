import { cx } from "./cx.js";

/** Status tag. state: "neutral" | "running" | "failed" | "ok". The text always names the state. */
export function StatusTag({ state = "neutral", className, children, ...rest }) {
  return <span {...rest} className={cx("jn-status", `jn-status--${state}`, className)}>{children}</span>;
}
