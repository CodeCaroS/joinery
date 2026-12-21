import { cx } from "./cx.js";

/**
 * Text field with a visible label. id is required: it ties label, hint and error to the control.
 * multiline renders a textarea. error replaces nothing: hint and error can both be shown.
 * width ("xs", "s", "m", default "full") narrows the control to hint at the expected input length.
 */
export function TextField({ id, label, hint, error, multiline = false, width = "full", className, ...rest }) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const Control = multiline ? "textarea" : "input";
  return (
    <div className={cx("jn-field", width !== "full" && `jn-field--${width}`, className)}>
      <label className="jn-field__label" htmlFor={id}>{label}</label>
      <Control
        {...rest}
        id={id}
        className="jn-field__control"
        aria-describedby={described}
        aria-invalid={error ? "true" : undefined}
      />
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
