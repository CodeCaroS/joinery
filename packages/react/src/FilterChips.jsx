import { useEffect, useRef, useState } from "react";
import { CHIP_TEXTS, fill, folded, keepChipsFocus, toggleValue } from "@codecaros/joinery-core/behaviors/chips.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";
import { IconText } from "./IconText.jsx";

/**
 * Filter chips: toggle buttons (aria-pressed) that narrow a list. options: [{ value, label, count? }];
 * value: the chosen values; onChange gets the new array, in the order of the options. Past visible
 * options the rest fold behind "Show n more"; a chosen chip never folds away. texts: { more, less }.
 */
export function FilterChips({ id, label, options, value = [], visible = Infinity, texts, onChange, className, ...rest }) {
  const t = { ...CHIP_TEXTS, ...texts };
  const [expanded, setExpanded] = useState(false);
  const [keep, setKeep] = useState(null);
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  useEffect(() => keepChipsFocus(ref.current), []);
  const { hidden, count, foldable } = folded(options, value, visible, expanded, keep);
  return (
    <div {...rest} ref={refs} className={cx("jn-chips", className)} role="group" aria-labelledby={`${id}-label`}
      data-visible={Number.isFinite(visible) ? visible : undefined}>
      <span className="jn-chips__label" id={`${id}-label`}>{label}</span>
      <ul className="jn-chips__list" id={`${id}-list`}>
        {options.map((o, i) => (
          <li key={o.value} hidden={hidden[i] || undefined}>
            <button type="button" className="jn-chip" aria-pressed={value.includes(o.value) ? "true" : "false"} data-value={o.value}
              onClick={() => { setKeep(o.value); onChange?.(toggleValue(options, value, o.value)); }}>
              <span className="jn-chip__label"><IconText icons={o}>{o.label}</IconText></span>
              {o.count !== undefined && <span className="jn-chip__count">{o.count}</span>}
            </button>
          </li>
        ))}
      </ul>
      {foldable && (count > 0 || expanded) && (
        <button type="button" className="jn-button jn-button--quiet jn-button--small jn-chips__more" aria-expanded={expanded ? "true" : "false"}
          aria-controls={`${id}-list`} data-more={t.more} data-less={t.less} onClick={() => { setKeep(null); setExpanded(!expanded); }}>
          <span className="jn-button__label">{expanded ? t.less : fill(t.more, { n: count })}</span>
        </button>
      )}
    </div>
  );
}
