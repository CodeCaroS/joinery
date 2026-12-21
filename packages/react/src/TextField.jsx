import { cx } from "./cx.js";

/**
 * Text field with a visible label. id is required: it ties label, hint and error to the control.
 * multiline renders a textarea. error replaces nothing: hint and error can both be shown.
 * width ("xs", "s", "m", default "full") narrows the control to hint at the expected input length.
 * prefix and suffix ("€", "https://", "kg") sit in the field's frame before and after the input and are
 * read with it as its description; not with multiline.
 */
export function TextField({ id, label, hint, error, multiline = false, width = "full", prefix, suffix, className, ...rest }) {
  const affixed = !multiline && (prefix || suffix);
  const described = [affixed && prefix && `${id}-prefix`, affixed && suffix && `${id}-suffix`, hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean).join(" ") || undefined;
  const Control = multiline ? "textarea" : "input";
  const control = (
    <Control
      {...rest}
      id={id}
      className="jn-field__control"
      aria-describedby={described}
      aria-invalid={error ? "true" : undefined}
    />
  );
  return (
    <div className={cx("jn-field", width !== "full" && `jn-field--${width}`, className)}>
      <label className="jn-field__label" htmlFor={id}>{label}</label>
      {affixed ? (
        <div className="jn-field__group">
          {prefix && <span className="jn-field__affix" id={`${id}-prefix`}>{prefix}</span>}
          {control}
          {suffix && <span className="jn-field__affix" id={`${id}-suffix`}>{suffix}</span>}
        </div>
      ) : control}
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
