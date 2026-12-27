import { useEffect, useRef } from "react";
import { watchStickyHeight } from "@codecaros/joinery-core/behaviors/chips.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Filter bar: the controls that narrow a list (search, Select, FilterChips, ActiveFilters) and one line
 * with the result count, announced politely. sticky keeps it at the top; it then reports its height so
 * focused elements scroll into view below it. label names the region.
 */
export function FilterBar({ label = "Filters", result, sticky = false, className, children, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  useEffect(() => (sticky ? watchStickyHeight(ref.current) : undefined), [sticky]);
  return (
    <section {...rest} ref={refs} className={cx("jn-filterbar", sticky && "jn-filterbar--sticky", className)} aria-label={label}>
      <div className="jn-filterbar__controls">{children}</div>
      <p className="jn-filterbar__result" role="status">{result}</p>
    </section>
  );
}
