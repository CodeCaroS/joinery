import { useEffect, useReducer, useRef } from "react";
import { createCombobox, COMBOBOX_TEXTS } from "@codecaros/joinery-core/behaviors/combobox.js";
import { fill } from "@codecaros/joinery-core/behaviors/chips.js";
import { cx } from "./cx.js";

/**
 * Combobox: a text field that filters a list of options as you type (APG combobox, listbox popup).
 * options: [{ value, label }]. value: the chosen value, or with multiple an array shown as chips.
 * onChange gets the new value; onSearch gets the text, for an app that loads options itself
 * (filter={false}, loading while it does). A status line says how many results there are.
 * For a few known options, Select (a native select) stays the better choice.
 */
export function Combobox({ id, label, options = [], value, multiple = false, filter = true, loading = false, hint, error,
  placeholder, texts, name, onChange, onSearch, className, ...rest }) {
  const ref = useRef(null);
  const ctl = useRef(null);
  const [, again] = useReducer(n => n + 1, 0);
  const handlers = useRef({});
  handlers.current = { onChange, onSearch };
  const t = { ...COMBOBOX_TEXTS, ...texts };
  const values = multiple ? (value ?? []) : [];
  const labelOf = v => options.find(o => o.value === v)?.label ?? v;
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  useEffect(() => {
    ctl.current = createCombobox(ref.current, {
      // Rendered again also when the app keeps its value, so the field shows that value and not the one picked.
      onChange: v => { handlers.current.onChange?.(v); again(); }, onSearch: q => handlers.current.onSearch?.(q),
    });
    return () => ctl.current.destroy();
  }, []);
  useEffect(() => { ctl.current?.refresh(value); });
  return (
    <div ref={ref} className={cx("jn-field", "jn-combobox", className)}
      data-value={multiple ? undefined : (value ?? "")} data-label={multiple || !value ? undefined : labelOf(value)}
      data-multiple={multiple ? "" : undefined} data-filter={filter ? undefined : "off"} data-name={multiple ? name : undefined} {...(texts ? { "data-text-results": t.results, "data-text-one": t.one, "data-text-none": t.none, "data-text-loading": t.loading, "data-text-remove": t.remove, "data-text-removed": t.removed } : {})}>
      <label className="jn-field__label" id={`${id}-label`} htmlFor={id}>{label}</label>
      {multiple && (
        <ul className="jn-combobox__chosen" aria-labelledby={`${id}-label`}>
          {values.map(v => (
            <li key={v}><button type="button" className="jn-combobox__chip" data-value={v} aria-label={fill(t.remove, { label: labelOf(v) })}>
              {labelOf(v)}<span className="jn-combobox__x" aria-hidden="true" /></button>{name && <input type="hidden" name={name} value={v} disabled={rest.disabled} form={rest.form} />}</li>
          ))}
        </ul>
      )}
      {name && !multiple && <input className="jn-combobox__value" type="hidden" name={name} defaultValue={value ?? ""} disabled={rest.disabled} form={rest.form} />}
      <div className="jn-combobox__box">
      <input {...rest} id={id} className="jn-field__control jn-combobox__input" type="text" role="combobox" aria-expanded="false"
        aria-controls={`${id}-list`} aria-autocomplete="list" autoComplete="off" placeholder={placeholder}
        defaultValue={multiple || !value ? "" : labelOf(value)} aria-describedby={described} aria-invalid={error ? "true" : undefined} />
      <div className="jn-combobox__popup" hidden>
        <ul id={`${id}-list`} className="jn-combobox__list" role="listbox" aria-labelledby={`${id}-label`}
          aria-multiselectable={multiple ? "true" : undefined} aria-busy={loading ? "true" : undefined}>
          {options.map((o, i) => (
            <li key={o.value} id={`${id}-opt-${i}`} className="jn-combobox__option" role="option" data-value={o.value}
              aria-selected={multiple && values.includes(o.value) ? "true" : "false"}>{o.label}</li>
          ))}
        </ul>
        <p className="jn-combobox__note" aria-hidden="true" hidden />
      </div>
      </div>
      <p className="jn-combobox__status jn-sr" role="status" />
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
