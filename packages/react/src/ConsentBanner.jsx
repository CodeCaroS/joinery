import { useEffect, useRef, useState } from "react";
import { Button } from "./Button.jsx";
import { Checkbox } from "./Checkbox.jsx";
import { AppLink } from "./AppLink.jsx";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

export const CONSENT_TEXTS = { reject: "Reject all", accept: "Accept all", choose: "Choose", save: "Save choice", privacy: "Privacy policy", purposes: "Purposes" };

/**
 * Consent banner. Reject and Accept are the same kind of button, side by side: refusing is as easy as agreeing.
 * Choose shows one unchecked box per purpose. onDecide gets the ids agreed to ([] for Reject all). It sits in
 * the page, not over it, so the imprint and privacy policy stay reachable; nothing that tracks may load before.
 */
export function ConsentBanner({ id, title, text, purposes = [], privacyHref, texts, onDecide, className, ...rest }) {
  const t = { ...CONSENT_TEXTS, ...texts };
  const [choosing, setChoosing] = useState(false);
  const [chosen, setChosen] = useState([]);
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  // Choose replaces itself with Save choice: focus goes to the first purpose, the same in every framework.
  useEffect(() => { if (choosing) ref.current?.querySelector(".jn-check__input")?.focus(); }, [choosing]);
  const toggle = (pid, on) => setChosen(list => (on ? [...list, pid] : list.filter(x => x !== pid)));
  return (
    <section {...rest} ref={refs} className={cx("jn-consent", className)} aria-labelledby={`${id}-title`}
      data-save-label={purposes.length ? t.save : undefined}>
      <h2 className="jn-consent__title" id={`${id}-title`}>{title}</h2>
      <p className="jn-consent__text">
        {text}
        {privacyHref && <>{" "}<AppLink className="jn-consent__link" href={privacyHref}>{t.privacy}</AppLink></>}
      </p>
      {purposes.length > 0 && (
        <ul className="jn-consent__purposes" aria-label={t.purposes} hidden={!choosing}>
          {purposes.map(p => (
            <li key={p.id}>
              <Checkbox id={`${id}-${p.id}`} label={p.label} hint={p.hint} checked={chosen.includes(p.id)} onChange={on => toggle(p.id, on)} />
            </li>
          ))}
        </ul>
      )}
      <div className="jn-consent__actions">
        <Button variant="secondary" onClick={() => onDecide?.([])}>{t.reject}</Button>
        <Button variant="secondary" onClick={() => onDecide?.(purposes.map(p => p.id))}>{t.accept}</Button>
        {purposes.length > 0 && (choosing
          ? <Button variant="quiet" onClick={() => onDecide?.(purposes.map(p => p.id).filter(x => chosen.includes(x)))}>{t.save}</Button>
          : <Button variant="quiet" onClick={() => setChoosing(true)}>{t.choose}</Button>)}
      </div>
    </section>
  );
}
