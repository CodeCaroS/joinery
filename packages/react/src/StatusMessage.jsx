import { cx } from "./cx.js";

const ICONS = { ok: "check", error: "alert" };

/**
 * Status message: a line that is announced when its text changes. tone: "info" | "ok" | "error".
 * ok and info use role="status" (polite), error role="alert". Render it from the start, empty, and
 * change only the text, so screen readers hear each new message once.
 */
export function StatusMessage({ tone = "info", className, children, ...rest }) {
  return (
    <p {...rest} className={cx("jn-message", `jn-message--${tone}`, className)} role={tone === "error" ? "alert" : "status"}>
      {children && ICONS[tone] && <span className={`jn-message__icon jn-glyph jn-glyph--${ICONS[tone]}`} aria-hidden="true" />}
      {children && <span className="jn-message__text">{children}</span>}
    </p>
  );
}
