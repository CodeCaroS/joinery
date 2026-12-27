import { useState } from "react";
import { stepValue, atLimit, readNumber, stepLabel, saidText, numberInputMode, ignoreWheel } from "@codecaros/joinery-core/behaviors/number.js";
import { cx } from "./cx.js";

/**
 * Number field: a labelled type=number input between − and + buttons. value is a number or null (empty).
 * Typing is allowed and checked by the browser against min, max and step; the buttons step and stay within
 * them. unit ("kg") sits in the frame and is read with the input. The buttons are out of the tab order
 * (arrow keys step the focused input) and named from decreaseLabel / increaseLabel ("{label}" is replaced).
 * disabled or readOnly also stops the buttons.
 */
export function NumberField({ id, label, hint, error, value, min, max, step = 1, unit, width = "s",
  decreaseLabel = "Decrease {label}", increaseLabel = "Increase {label}", onChange, className, ...rest }) {
  const [said, setSaid] = useState("");
  const limits = { min, max, locked: rest.disabled || rest.readOnly || rest.readonly };
  const described = [unit && `${id}-unit`, hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const press = direction => {
    if (atLimit(value, direction, limits)) return;
    const next = stepValue(value, direction, { min, max, step });
    setSaid(previous => saidText(next, unit, previous));
    onChange?.(next);
  };
  const button = (direction, glyph, name) => (
    <button type="button" className="jn-number__step" tabIndex={-1} aria-controls={id} aria-label={stepLabel(name, label)}
      aria-disabled={atLimit(value, direction, limits) ? "true" : undefined} onClick={() => press(direction)}><span className={`jn-glyph jn-glyph--${glyph}`} aria-hidden="true" /></button>
  );
  return (
    <div className={cx("jn-field", "jn-number", width !== "full" && `jn-field--${width}`, className)}>
      <label className="jn-field__label" htmlFor={id}>{label}</label>
      <div className="jn-field__group">
        {button(-1, "minus", decreaseLabel)}
        <input {...rest} type="number" id={id} className="jn-field__control jn-number__input" inputMode={numberInputMode(min)}
          min={min} max={max} step={step} value={value ?? ""} aria-describedby={described} aria-invalid={error ? "true" : undefined}
          onWheel={event => { ignoreWheel(event); rest.onWheel?.(event); }} onChange={event => onChange?.(readNumber(event.target))} />
        {unit && <span className="jn-field__affix" id={`${id}-unit`}>{unit}</span>}
        {button(1, "plus", increaseLabel)}
      </div>
      <span className="jn-sr" role="status">{said}</span>
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
