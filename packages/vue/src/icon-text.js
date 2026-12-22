import { h, isVNode } from "vue";
import { iconDrawing } from "@codecaros/joinery-core/behaviors/icons.js";
import Icon from "./Icon.vue";

/** What an icon prop may be: the name of an icon, a component, an element made with h(), or a slot. */
export const ICON = [String, Object, Function];

/** An icon prop as it is drawn. */
export const DrawIcon = ({ icon }) => {
  if (typeof icon === "string") return iconDrawing(icon) ? h(Icon, { name: icon }) : icon;
  return !icon || isVNode(icon) ? icon : h(icon);
};
DrawIcon.props = ["icon"];

const slot = (icon, side) => (icon ? h("span", { class: `jn-icon-slot jn-icon-slot--${side}`, "aria-hidden": "true" }, [h(DrawIcon, { icon })]) : null);

/** A label with the icons of iconStart and iconEnd around it. The icons are decoration: the label names. */
export const IconText = ({ icons }, { slots }) => [slot(icons?.iconStart, "start"), slots.default?.(), slot(icons?.iconEnd, "end")];
IconText.props = ["icons"];
