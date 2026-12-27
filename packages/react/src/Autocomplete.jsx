import { useEffect, useRef } from "react";
import { createCombobox, AUTOCOMPLETE_TEXTS } from "@codecaros/joinery-core/behaviors/combobox.js";
import { cx } from "./cx.js";

/**
 * Autocomplete: a text field that suggests completions (places, earlier searches) while people may keep
 * their own text (APG combobox with list autocomplete). suggestions: strings. value: the text. onChange gets
 * the text as it is typed and the suggestion taken. Arrow keys move through the suggestions, Enter or a tap
 * takes one, Escape closes the list and keeps the text; the part that matches is marked. For a choice from a
 * fixed list, use Combobox; for addresses and e-mail, a TextField with the browser's own autocomplete.
 */
export function Autocomplete({ id, label, suggestions = [], value = "", filter = true, loading = false, hint, error,
  placeholder, texts, onChange, className, ...rest }) {
  const ref = useRef(null);
  const ctl = useRef(null);
  const handlers = useRef({});
  handlers.current = { onChange };
  const t = { ...AUTOCOMPLETE_TEXTS, ...texts };
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  useEffect(() => {
    ctl.current = createCombobox(ref.current, { onChange: v => handlers.current.onChange?.(v) });
    return () => ctl.current.destroy();
  }, []);
  useEffect(() => { ctl.current?.refresh(value); });
  return (
    <div ref={ref} className={cx("jn-field", "jn-combobox", "jn-autocomplete", className)} data-free="" data-value={value ?? ""}
      data-filter={filter ? undefined : "off"} data-text-results={t.results} data-text-one={t.one} data-text-none={t.none} data-text-loading={t.loading}>
      <label className="jn-field__label" id={`${id}-label`} htmlFor={id}>{label}</label>
      <div className="jn-combobox__box">
      <input {...rest} id={id} className="jn-field__control jn-combobox__input" type="text" role="combobox" aria-expanded="false"
        aria-controls={`${id}-list`} aria-autocomplete="list" autoComplete="off" placeholder={placeholder}
        defaultValue={value ?? ""} aria-describedby={described} aria-invalid={error ? "true" : undefined} />
      <div className="jn-combobox__popup" hidden>
        <ul id={`${id}-list`} className="jn-combobox__list" role="listbox" aria-labelledby={`${id}-label`} aria-busy={loading ? "true" : undefined}>
          {suggestions.map((s, i) => (
            <li key={i} id={`${id}-opt-${i}`} className="jn-combobox__option" role="option" data-value={s} aria-selected="false">{s}</li>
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
