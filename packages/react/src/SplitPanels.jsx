import { useEffect, useRef } from "react";
import { createSplit } from "@codecaros/joinery-core/behaviors/split.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * SplitPanels: two panes side by side with a separator people move with the pointer or the keyboard.
 * id prefixes the pane ids; label names the separator ("Resize the list"). start and end are the panes'
 * content. value is the first pane's share in percent (default 50), kept between min and max; step is how
 * far an arrow key moves it; onChange gets each new value. Below 40rem the panes stack and the separator
 * goes, as there is no room to share.
 */
export function SplitPanels({ id, label, start, end, value = 50, min = 20, max = 80, step = 5, onChange, className, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const split = useRef(null);
  const change = useRef(onChange);
  change.current = onChange;
  useEffect(() => {
    split.current = createSplit(ref.current, { onChange: v => change.current?.(v) });
    return () => split.current.destroy();
  }, [min, max, step]);
  // A new value from the app moves the separator; the Enter position follows it.
  useEffect(() => { split.current?.set(value); }, [value]);
  return (
    <div {...rest} ref={refs} className={cx("jn-split", className)} data-step={step}>
      <div className="jn-split__pane" id={`${id}-start`}>{start}</div>
      <div className="jn-split__separator" role="separator" tabIndex={0} aria-label={label} aria-orientation="vertical"
        aria-controls={`${id}-start`} aria-valuenow={value} aria-valuetext={`${value}%`} aria-valuemin={min} aria-valuemax={max}><span className="jn-split__step" data-step="-1" aria-hidden="true"></span><span className="jn-split__step" data-step="1" aria-hidden="true"></span></div>
      <div className="jn-split__pane" id={`${id}-end`}>{end}</div>
    </div>
  );
}
