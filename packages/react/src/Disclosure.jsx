import { cx } from "./cx.js";

/** Disclosure on native details/summary. Give several the same name to let only one stay open. */
export function Disclosure({ summary, open = false, name, className, children, ...rest }) {
  return (
    <details {...rest} className={cx("jn-disclosure", className)} open={open || undefined} name={name}>
      <summary className="jn-disclosure__summary">{summary}</summary>
      <div className="jn-disclosure__body">{children}</div>
    </details>
  );
}
