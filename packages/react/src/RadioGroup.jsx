import { cx } from "./cx.js";

/**
 * Radio group: a fieldset with a legend and native radio buttons, for one choice out of up to about five
 * that is sent with a form. id names the group (the radios' name) and is the first radio's id, so an
 * ErrorSummary link lands on it; the others get `${id}-${value}`. options: [{ value, label }].
 * Hint and error sit under the legend and describe the whole group. With an error the group is aria-invalid (a radio
 * itself can't be) and each radio is described by it too, since screen readers often skip a group's description on Tab.
 * onChange gets the chosen value.
 * With onChange the group is controlled (value decides what is checked); without it, value is only where
 * it starts, as in Vue, Svelte and Jinja. required goes on every radio (a fieldset can't be required);
 * other attributes, such as disabled, go to the fieldset.
 */
export function RadioGroup({ id, label, options, value, hint, error, required = false, onChange, className, ...rest }) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset {...rest} role="radiogroup" className={cx("jn-radios", className)} aria-invalid={error ? "true" : undefined} aria-describedby={described}>
      <legend className="jn-radios__legend">{label}</legend>
      {hint && <p className="jn-radios__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-radios__error" id={`${id}-error`}>{error}</p>}
      {options.map((o, i) => {
        const optionId = i === 0 ? id : `${id}-${o.value}`;
        return (
          <div key={o.value} className="jn-radios__option">
            <input type="radio" className="jn-radios__input" id={optionId} name={id} value={o.value} required={required || undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              {...(onChange ? { checked: o.value === value } : { defaultChecked: o.value === value })}
              onChange={() => onChange?.(o.value)} />
            <label className="jn-radios__label" htmlFor={optionId}>{o.label}</label>
          </div>
        );
      })}
    </fieldset>
  );
}
