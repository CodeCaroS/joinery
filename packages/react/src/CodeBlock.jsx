import { CopyButton } from "./CopyButton.jsx";
import { cx } from "./cx.js";

/**
 * Code block: the code with its label and a copy button in a bar on top, as one box. The code is shown
 * as text and scrolls inside the box (wrap: wraps instead). onCopy(code) after a successful copy.
 * copyLabel defaults to "Copy " + label; texts overrides the copy status { copied, failed }.
 */
export function CodeBlock({ code, label, language, copyLabel, texts, wrap = false, onCopy, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-code", wrap && "jn-code--wrap", className)}>
      <div className="jn-code__bar">
        <p className="jn-code__label">{label}</p>
        <CopyButton value={code} size="small" texts={texts} onCopy={onCopy}>{copyLabel ?? `Copy ${label}`}</CopyButton>
      </div>
      <pre className="jn-code__body" tabIndex={0} aria-label={label}><code className={language ? `language-${language}` : undefined}>{code}</code></pre>
    </div>
  );
}
