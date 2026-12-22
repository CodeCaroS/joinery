import { iconDrawing } from "@codecaros/joinery-core/behaviors/icons.js";
import { cx } from "./cx.js";

/**
 * Icon: one of the recommended icons (Solar Linear, CC BY 4.0) or what setIcons() put in its place, drawn in the
 * text color and sized in em. Without label it is decoration (aria-hidden), for an icon next to words. With
 * label it is an image with that name, for an icon that stands alone. optical nudges a one-sided glyph (play,
 * arrow) to look centered.
 */
export function Icon({ name, label, optical = false, className, ...rest }) {
  const drawing = iconDrawing(name);
  if (!drawing) return null;
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" };
  if (drawing.className) return <i {...rest} className={cx(drawing.className, optical && "jn-icon--optical", className)} {...a11y} />;
  return (
    <svg {...rest} className={cx("jn-icon", drawing.filled && "jn-icon--filled", optical && "jn-icon--optical", className)} viewBox={drawing.viewBox} focusable="false" {...a11y}>
      {drawing.paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
