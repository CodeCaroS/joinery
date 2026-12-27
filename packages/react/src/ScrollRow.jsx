import { useEffect, useRef } from "react";
import { createScrollRow } from "@codecaros/joinery-core/behaviors/scroll-row.js";
import { Card } from "./Card.jsx";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * ScrollRow: a titled row that scrolls sideways and snaps to its items. items are Card props (title level + 1);
 * for cards with actions or anything else pass <li> elements as children instead. Two buttons, named after the
 * row, move it by what is in view, and a count says where it is ({from}, {to} and {total}); both appear only
 * when the items don't fit. id names the title.
 */
export function ScrollRow({ id, title, items, level = 2, prevLabel = "Previous", nextLabel = "Next",
  countText = "{from} to {to} of {total}", countOneText = "{from} of {total}", className, children, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  useEffect(() => createScrollRow(ref.current).destroy, []);
  const Heading = `h${level}`;
  return (
    <div {...rest} ref={refs} className={cx("jn-scroll-row", className)}>
      <div className="jn-scroll-row__header">
        <Heading className="jn-scroll-row__title" id={`${id}-title`}>{title}</Heading>
        <div className="jn-scroll-row__controls" data-range={countText} data-one={countOneText} hidden>
          <p className="jn-scroll-row__count"></p>
          <button type="button" className="jn-scroll-row__step" data-step="-1" aria-label={`${prevLabel}: ${title}`}><span className="jn-scroll-row__chevron" aria-hidden="true"></span></button>
          <button type="button" className="jn-scroll-row__step" data-step="1" aria-label={`${nextLabel}: ${title}`}><span className="jn-scroll-row__chevron" aria-hidden="true"></span></button>
        </div>
      </div>
      <div className="jn-scroll-row__track" role="region" aria-labelledby={`${id}-title`} tabIndex={0}>
        <ul className="jn-scroll-row__list" role="list">{items ? items.map(item => <li key={item.id}><Card {...item} level={level + 1} /></li>) : children}</ul>
      </div>
    </div>
  );
}
