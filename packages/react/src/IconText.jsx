import { iconDrawing } from "@codecaros/joinery-core/behaviors/icons.js";
import { Icon } from "./Icon.jsx";

/** An icon prop as it is drawn: the name of an icon, or anything React can render (an element, a character). */
export const drawIcon = icon => (typeof icon === "string" && iconDrawing(icon) ? <Icon name={icon} /> : icon);

/** A label with the icons of iconStart and iconEnd around it. The icons are decoration: the label names. */
export function IconText({ icons = {}, children }) {
  const { iconStart, iconEnd } = icons;
  return (
    <>
      {iconStart && <span className="jn-icon-slot jn-icon-slot--start" aria-hidden="true">{drawIcon(iconStart)}</span>}
      {children}
      {iconEnd && <span className="jn-icon-slot jn-icon-slot--end" aria-hidden="true">{drawIcon(iconEnd)}</span>}
    </>
  );
}
