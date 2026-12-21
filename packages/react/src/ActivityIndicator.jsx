import { activityGlyph, ACTIVITY_NAMES } from "@codecaros/joinery-core/behaviors/activity.js";
import { cx } from "./cx.js";

export { ACTIVITY_NAMES };

/**
 * Activity indicator: a small glyph that says whether something is waiting, running, done or failed, for a
 * list row or a status line. Each state has its own shape and a name. label shows the name as text beside
 * the glyph; without it the glyph is an image named from names (ACTIVITY_NAMES by default). It announces
 * nothing itself: say a change once with StatusMessage, and set aria-busy on the region that is working.
 */
export function ActivityIndicator({ state = "neutral", label, names, className, ...rest }) {
  const shown = label != null && label !== "";
  const name = shown ? label : { ...ACTIVITY_NAMES, ...names }[state] ?? ACTIVITY_NAMES.neutral;
  return (
    <span {...rest} className={cx("jn-activity", `jn-activity--${state}`, className)}
      role={shown ? undefined : "img"} aria-label={shown ? undefined : name}>
      <svg className="jn-activity__glyph" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d={activityGlyph(state)} /></svg>
      {shown && <span className="jn-activity__label">{label}</span>}
    </span>
  );
}
