import { cx } from "./cx.js";

/**
 * Select: a native <select> with a visible label, hint and error, styled like TextField. id is required.
 * options: [{ value, label }]. value is the chosen value; onChange gets the new value.
 * For one choice out of a few known options (sort order, a single filter); for many, a search field.
 */
export function Select({ id, label, options, value, hint, error, width = "full", onChange, className, ...rest }) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("jn-field", width !== "full" && `jn-field--${width}`, className)}>
      <label className="jn-field__label" htmlFor={id}>{label}</label>
      <select {...rest} id={id} className="jn-field__control jn-select" value={value} aria-describedby={described}
        aria-invalid={error ? "true" : undefined} onChange={event => onChange?.(event.target.value)}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
