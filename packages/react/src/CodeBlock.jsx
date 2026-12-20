import { highlightLines } from "@codecaros/joinery-core/behaviors/highlight.js";
import { CopyButton } from "./CopyButton.jsx";
import { cx } from "./cx.js";

/**
 * Code block: the code with its label and a copy button in a bar on top, as one box. The code is shown
 * as text, line by line, highlighted when language is known (html, vue, svelte, css, js, ts, jsx, tsx,
 * json, php, python, bash, jinja, sql, yaml), and scrolls inside the box (wrap: wraps instead).
 * lineNumbers shows numbers that are not copied. onCopy(code) after a successful copy.
 * copyLabel defaults to "Copy " + label; texts overrides the copy status { copied, failed }.
 */
export function CodeBlock({ code, label, language, lineNumbers = false, copyLabel, texts, wrap = false, onCopy, className, ...rest }) {
  const lines = highlightLines(code, language);
  return (
    <div {...rest} className={cx("jn-code", wrap && "jn-code--wrap", lineNumbers && "jn-code--numbered", className)}>
      <div className="jn-code__bar">
        <p className="jn-code__label">{label}</p>
        <CopyButton value={code} size="small" texts={texts} onCopy={onCopy}>{copyLabel ?? `Copy ${label}`}</CopyButton>
      </div>
      <pre className="jn-code__body" tabIndex={0} role="region" aria-label={label}><code className={language ? `language-${language}` : undefined}>{lines.map((line, i) => [
        i ? "\n" : null,
        <span key={i} className="jn-code__line">{line.map((t, j) => (t.t ? <span key={j} className={`jn-code__${t.t}`}>{t.s}</span> : t.s))}</span>,
      ])}</code></pre>
    </div>
  );
}
