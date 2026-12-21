import { ratioClass } from "@codecaros/joinery-core/behaviors/ratio.js";
import { cx } from "./cx.js";

/**
 * ImageGrid: pictures in even rows, all cropped to one ratio (default "4/3"), with an optional caption under
 * each. items: [{ src, alt, caption? }]. alt says what the picture shows; leave it "" only when the
 * caption already says everything. label names the list for screen readers ("Photos from the trip").
 * The columns follow the width: as many as fit at about 10rem each.
 */
export function ImageGrid({ items, label, ratio = "4/3", eager = 0, className, ...rest }) {
  if (!items?.length) return null;
  return (
    <ul {...rest} className={cx("jn-image-grid", className)} role="list" aria-label={label}>
      {items.map((item, i) => (
        <li key={i}>
          <figure className="jn-image-grid__item">
            <div className={cx("jn-ratio", `jn-ratio--${ratioClass(ratio, "4/3")}`)}><img src={item.src} alt={item.alt ?? ""} loading={i < eager ? undefined : "lazy"} decoding="async" /></div>
            {item.caption && <figcaption className="jn-image-grid__caption">{item.caption}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  );
}
