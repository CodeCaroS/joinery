import { ratioClass } from "@codecaros/joinery-core/behaviors/ratio.js";
import { cx } from "./cx.js";

/**
 * AspectRatio: a box that keeps its ratio as its width changes, so the page does not jump while a picture
 * loads. ratio: "1/1", "4/3", "3/2", "16/9" (default), "3/4" or "9/16". The image or video inside fills the
 * box and is cropped, never stretched; give it its own alt text.
 */
export function AspectRatio({ ratio = "16/9", className, children, ...rest }) {
  return <div {...rest} className={cx("jn-ratio", `jn-ratio--${ratioClass(ratio)}`, className)}>{children}</div>;
}
