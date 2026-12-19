import { useRef } from "react";
import { CHIP_TEXTS, fill, refocusAfterRemove } from "@codecaros/joinery-core/behaviors/chips.js";
import { cx } from "./cx.js";

/**
 * Active filters: what narrows the list right now, as input chips with a remove button each, plus
 * "Clear filters". items: [{ id, label }]. onRemove(id), onClear(). Renders nothing without items.
 * texts: { active, remove ("Remove {label}"), clear }.
 */
export function ActiveFilters({ id, items, texts, onRemove, onClear, className, ...rest }) {
  const t = { ...CHIP_TEXTS, ...texts };
  const root = useRef(null);
  if (!items?.length) return null;
  const remove = (itemId, index) => { onRemove?.(itemId); requestAnimationFrame(() => refocusAfterRemove(root.current, index)); };
  return (
    <div {...rest} ref={root} className={cx("jn-active-filters", className)} role="group" aria-labelledby={`${id}-label`}>
      <span className="jn-chips__label" id={`${id}-label`}>{t.active}</span>
      <ul className="jn-chips__list">
        {items.map((item, i) => (
          <li key={item.id}>
            <span className="jn-chip jn-chip--input">
              <span className="jn-chip__label">{item.label}</span>
              <button type="button" className="jn-chip__remove" aria-label={fill(t.remove, { label: item.label })} data-id={item.id}
                onClick={() => remove(item.id, i)}><span aria-hidden="true">✕</span></button>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="jn-button jn-button--quiet jn-button--small jn-active-filters__clear" onClick={() => onClear?.()}>
        <span className="jn-button__label">{t.clear}</span>
      </button>
    </div>
  );
}
