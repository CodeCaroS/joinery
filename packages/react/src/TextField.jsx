import { useEffect, useRef, useState } from "react";
import { clearInput, fieldActionName, onReset } from "@codecaros/joinery-core/behaviors/field.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Text field with a visible label. id is required: it ties label, hint and error to the control.
 * multiline renders a textarea. error replaces nothing: hint and error can both be shown.
 * width ("xs", "s", "m", default "full") narrows the control to hint at the expected input length.
 * prefix and suffix ("€", "https://", "kg") sit in the field's frame before and after the input and are
 * read with it as its description. clearLabel ("Clear {label}") adds a clear button in the frame, shown
 * while there is text; it empties the field as typing would and puts focus back. Neither with multiline.
 */
export function TextField({ id, label, hint, error, multiline = false, width = "full", prefix, suffix, clearLabel, className, ...rest }) {
  const single = !multiline;
  const grouped = single && (prefix || suffix || clearLabel);
  const [filled, setFilled] = useState(() => Boolean(rest.value ?? rest.defaultValue));
  useEffect(() => { if (rest.value !== undefined) setFilled(Boolean(rest.value)); }, [rest.value]);
  const input = useRef(null);
  const refs = useRefs(input, rest.ref);
  useEffect(() => input.current && onReset(input.current, () => setFilled(Boolean(input.current?.value))), []);
  const described = [grouped && prefix && `${id}-prefix`, grouped && suffix && `${id}-suffix`, hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean).join(" ") || undefined;
  const Control = multiline ? "textarea" : "input";
  const control = (
    <Control
      {...rest}
      ref={refs}
      id={id}
      className="jn-field__control"
      aria-describedby={described}
      aria-invalid={error ? "true" : undefined}
      onInput={event => { setFilled(Boolean(event.target.value)); rest.onInput?.(event); }}
    />
  );
  return (
    <div className={cx("jn-field", width !== "full" && `jn-field--${width}`, className)}>
      <label className="jn-field__label" htmlFor={id}>{label}</label>
      {grouped ? (
        <div className="jn-field__group">
          {prefix && <span className="jn-field__affix" id={`${id}-prefix`}>{prefix}</span>}
          {control}
          {suffix && <span className="jn-field__affix" id={`${id}-suffix`}>{suffix}</span>}
          {clearLabel && (
            <button type="button" className="jn-field__clear" aria-controls={id} aria-label={fieldActionName(clearLabel, label)}
              hidden={!filled || Boolean(rest.disabled || rest.readOnly || rest.readonly)} onClick={() => clearInput(input.current)}><span className="jn-glyph jn-glyph--clear" aria-hidden="true"></span></button>
          )}
        </div>
      ) : control}
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
