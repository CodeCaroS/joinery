import { useEffect, useRef } from "react";
import { watchActionBar } from "@codecaros/joinery-core/behaviors/action-bar.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Action bar: the buttons of a long form or page, kept at the bottom of the window (or of the Dialog it is in)
 * while the content above scrolls. The main action comes first. Put it last inside the form, so its submit
 * button sends the form. It reports its height, so a focused field scrolls to above it.
 */
export function ActionBar({ className, children, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  useEffect(() => watchActionBar(ref.current), []);
  return <div {...rest} ref={refs} className={cx("jn-actionbar", className)}>{children}</div>;
}
