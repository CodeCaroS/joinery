import { cx } from "./cx.js";

/**
 * Separator: a thin line between groups. decorative (the default) keeps it out of the accessibility tree
 * (role=none), because a line screen readers announce between every group is noise; set decorative={false}
 * when it separates groups that belong together, as in a toolbar or menu (role=separator). vertical draws
 * it upright, for a row of controls. Between sections of running text, use <hr>.
 */
export function Separator({ decorative = true, vertical = false, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-separator", vertical && "jn-separator--vertical", className)}
      role={decorative ? "none" : "separator"}
      aria-orientation={!decorative && vertical ? "vertical" : undefined} />
  );
}
