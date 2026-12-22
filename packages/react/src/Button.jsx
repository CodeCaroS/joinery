import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * Button. variant: "primary" | "secondary" | "quiet" | "danger". size "small" is for dense rows and cards.
 * disabled uses aria-disabled so the button stays focusable and its reason (aria-describedby) is read.
 * loading keeps the width, shows a running line and ignores clicks, so a double click sends nothing twice.
 */
export function Button({ variant = "primary", size = "medium", type = "button", disabled = false, loading = false, iconStart, iconEnd,
  className, onClick, children, ...rest }) {
  const blocked = disabled || loading;
  return (
    <button
      {...rest}
      type={type}
      className={cx("jn-button", `jn-button--${variant}`, size === "small" && "jn-button--small", className)}
      aria-disabled={disabled ? "true" : undefined}
      aria-busy={loading ? "true" : undefined}
      onClick={event => { if (blocked) { event.preventDefault(); return; } onClick?.(event); }}
    >
      <span className="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{children}</IconText></span>
    </button>
  );
}
