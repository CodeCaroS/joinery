import { ICON_PATHS } from "@codecaros/joinery-core/behaviors/icon-paths.js";
import { cx } from "./cx.js";

/**
 * Icon: one of the recommended icons (Solar Linear, CC BY 4.0), drawn in the text color and sized in em.
 * Without label it is decoration (aria-hidden), for an icon next to words. With label it is an image with
 * that name, for an icon that stands alone. optical nudges a one-sided glyph (play, arrow) to look centered.
 */
export function Icon({ name, label, optical = false, className, ...rest }) {
  const paths = ICON_PATHS[name];
  if (!paths) return null;
  return (
    <svg {...rest} className={cx("jn-icon", optical && "jn-icon--optical", className)} viewBox="0 0 24 24" focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" })}>
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
