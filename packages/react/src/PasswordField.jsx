import { useEffect, useRef, useState } from "react";
import { PASSWORD_TEXTS } from "@codecaros/joinery-core/behaviors/field.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

export { PASSWORD_TEXTS };

/**
 * Password field: a TextField frame with a Show / Hide button that turns the password into plain text and
 * back, says so in a status, and hides it again when the form is sent. autocomplete is "current-password"
 * for sign-in and "new-password" when choosing one, so password managers fill or suggest. texts overrides
 * { show, hide, showName, hideName, shown, hidden }. onToggle(visible).
 */
export function PasswordField({ id, label, hint, error, autocomplete = "current-password", width = "full", texts, onToggle,
  className, ...rest }) {
  const t = { ...PASSWORD_TEXTS, ...texts };
  const [visible, setVisible] = useState(false);
  const [said, setSaid] = useState("");
  const input = useRef(null);
  const refs = useRefs(input, rest.ref);
  const show = next => { setVisible(next); setSaid(next ? t.shown : t.hidden); onToggle?.(next); };
  // Sending the form hides the password again. Listening on the document finds the form whenever the field
  // is put into one, and needs no form at mount.
  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const hideRef = useRef(null);
  hideRef.current = () => show(false);
  useEffect(() => {
    const hide = event => { if (visibleRef.current && event.target.contains(input.current)) hideRef.current(); };
    document.addEventListener("submit", hide, true);
    return () => document.removeEventListener("submit", hide, true);
  }, []);
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("jn-field", "jn-password", width !== "full" && `jn-field--${width}`, className)}
      data-texts={texts ? JSON.stringify(texts) : undefined}>
      <label className="jn-field__label" htmlFor={id}>{label}</label>
      <div className="jn-field__group">
        <input {...rest} ref={refs} type={visible ? "text" : "password"} id={id} className="jn-field__control jn-password__input"
          autoComplete={autocomplete} spellCheck="false" autoCapitalize="none"
          aria-describedby={described} aria-invalid={error ? "true" : undefined} />
        <button type="button" className="jn-field__action jn-password__toggle" aria-controls={id}
          aria-label={visible ? t.hideName : t.showName} onClick={() => show(!visible)}>
          <span>{visible ? t.hide : t.show}</span><span aria-hidden="true">{visible ? t.show : t.hide}</span>
        </button>
      </div>
      <span className="jn-sr" role="status">{said}</span>
      {hint && <p className="jn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
