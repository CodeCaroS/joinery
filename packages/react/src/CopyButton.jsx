import { useEffect, useRef, useState } from "react";
import { copyText, COPY_TEXTS, COPIED_MS } from "@codecaros/joinery-core/behaviors/copy.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

export { COPY_TEXTS };

/**
 * Copy button: puts value on the clipboard and says so beside the button, shown and announced. If the
 * browser refuses, it says how to copy by hand. onCopy(value) after a successful copy. texts overrides
 * { label, copied, failed }; children, if given, are the label.
 */
export function CopyButton({ value, texts, variant = "secondary", size = "medium", iconStart, iconEnd, onCopy, className, children, ...rest }) {
  const t = { ...COPY_TEXTS, ...texts };
  const [message, setMessage] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    const ok = await copyText(value);
    setMessage(ok ? t.copied : t.failed);
    if (ok) { timer.current = setTimeout(() => setMessage(""), COPIED_MS); onCopy?.(value); }
  };
  return (
    <span {...rest} className={cx("jn-copy", className)} data-copied={texts?.copied} data-failed={texts?.failed}>
      <button type="button" className={cx("jn-button", `jn-button--${variant}`, size === "small" && "jn-button--small", "jn-copy__button")}
        data-value={value} onClick={copy}>
        <span className="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{children ?? t.label}</IconText></span>
      </button>
      <span className="jn-copy__status" role="status">{message}</span>
    </span>
  );
}
