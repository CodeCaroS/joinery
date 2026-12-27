import { cx } from "./cx.js";

/**
 * Checkbox with its label beside it, for a choice sent with a form. For consent: one box per purpose,
 * never checked in advance, the label names what is agreed to. onChange gets the new boolean.
 * With onChange the box is controlled (checked follows the prop); without it, checked is only where it
 * starts and the box toggles on its own, as in Vue, Svelte and Jinja. todo strikes the label through once
 * ticked, for a list that is worked off.
 */
export function Checkbox({ id, label, hint, error, checked = false, todo = false, onChange, className, ...rest }) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("jn-check", todo && "jn-check--todo", className)}>
      <input {...rest} type="checkbox" id={id} className="jn-check__input" {...(onChange ? { checked } : { defaultChecked: checked })}
        aria-describedby={described} aria-invalid={error ? "true" : undefined}
        onChange={event => onChange?.(event.target.checked)} />
      <label className="jn-check__label" htmlFor={id}>{label}</label>
      {hint && <p className="jn-check__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-check__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
