import { useState } from "react";
import { stepValue, atLimit, readNumber, stepLabel } from "@codecaros/joinery-core/behaviors/number.js";
import { cx } from "./cx.js";

/**
 * Number field: a labelled type=number input between − and + buttons. value is a number or null (empty).
 * Typing is allowed and checked by the browser against min, max and step; the buttons step and stay within
 * them. unit ("kg") sits in the frame and is read with the input. The buttons are out of the tab order
 * (arrow keys step the focused input) and named from decreaseLabel / increaseLabel ("{label}" is replaced).
 */
export function NumberField({ id, label, hint, error, value, min, max, step = 1, unit, width = "s",
  decreaseLabel = "Decrease {label}", increaseLabel = "Increase {label}", onChange, className, ...rest }) {
  const [said, setSaid] = useState("");
  const described = [unit && `${id}-unit`, hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const press = direction => {
    if (atLimit(value, direction, { min, max })) return;
    const next = stepValue(value, direction, { min, max, step });
    setSaid(unit ? `${next} ${unit}` : String(next));
    onChange?.(next);
  };
  const button = (direction, text, name) => (
    <button type="button" className="jn-number__step" tabIndex={-1} aria-controls={id} aria-label={stepLabel(name, label)}
      aria-disabled={atLimit(value, direction, { min, max }) ? "true" : undefined} onClick={() => press(direction)}>{text}</button>
  );
  return (
    <div className={cx("jn-field", "jn-number", width !== "full" && `jn-field--${width}`, className)}>
      <label className="jn-field__label" htmlFor={id}>{label}</label>
      <div className="jn-field__group">
        {button(-1, "−", decreaseLabel)}
        <input {...rest} type="number" id={id} className="jn-field__control jn-number__input" inputMode="decimal"
          min={min} max={max} step={step} value={value ?? ""} aria-describedby={described} aria-invalid={error ? "true" : undefined}
          onChange={event => onChange?.(readNumber(event.target))} />
        {unit && <span className="jn-field__affix" id={`${id}-unit`}>{unit}</span>}
        {button(1, "+", increaseLabel)}
      </div>
      <span className="jn-sr" role="status">{said}</span>
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
