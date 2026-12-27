import { useRef } from "react";
import { checkedValues } from "@codecaros/joinery-core/behaviors/checked.js";
import { cx } from "./cx.js";

/**
 * Checkbox group: a fieldset with a legend and one native checkbox per option, for several answers to one
 * question. id names the group (the boxes' name) and is the first box's id, so an ErrorSummary link lands on
 * it; the others get `${id}-${value}`. options: [{ value, label, hint? }]. value: the ticked ones. onChange
 * gets the new list in the order of the options, then values that are ticked but not among the options now. With onChange the group is controlled; without it, value is
 * only where it starts, as in Vue, Svelte and Jinja. scroll puts a long list in a box of its own that scrolls.
 * Other attributes, such as disabled, go to the fieldset.
 */
export function CheckboxGroup({ id, label, options, value = [], hint, error, scroll = false, onChange, className, ...rest }) {
  const list = useRef(null);
  const ticked = value ?? [];
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset {...rest} className={cx("jn-checks", className)} aria-describedby={described}>
      <legend className="jn-checks__legend">{label}</legend>
      {hint && <p className="jn-checks__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="jn-checks__error" id={`${id}-error`}>{error}</p>}
      <div ref={list} className={cx("jn-checks__list", scroll && "jn-checks__list--scroll")}>
        {options.map((o, i) => {
          const boxId = i === 0 ? id : `${id}-${o.value}`;
          return (
            <div key={o.value} className="jn-check">
              <input type="checkbox" className="jn-check__input" id={boxId} name={id} value={o.value}
                aria-describedby={[o.hint && `${boxId}-about`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
                aria-invalid={error ? "true" : undefined}
                {...(onChange ? { checked: ticked.includes(o.value) } : { defaultChecked: ticked.includes(o.value) })}
                onChange={() => onChange?.(checkedValues(list.current, ticked))} />
              <label className="jn-check__label" htmlFor={boxId}>{o.label}</label>
              {o.hint && <p className="jn-check__hint" id={`${boxId}-about`}>{o.hint}</p>}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
