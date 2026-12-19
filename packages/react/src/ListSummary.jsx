import { cx } from "./cx.js";

/** List summary: counts for a whole list. items: [{ count, label }]; note: e.g. "about 4 min left". */
export function ListSummary({ items = [], note, className, ...rest }) {
  return (
    <p {...rest} className={cx("jn-summary", className)}>
      {items.map(item => <span key={item.label} className="jn-summary__item"><span className="jn-summary__count">{item.count}</span> {item.label}</span>)}
      {note && <span className="jn-summary__note">{note}</span>}
    </p>
  );
}
