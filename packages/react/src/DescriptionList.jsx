import { AppLink } from "./AppLink.jsx";
import { cx } from "./cx.js";

/**
 * Description list: facts as name and value in a real <dl>. items: [{ label, value, href?, action? }];
 * href and action together add a link at the end of the row, such as "Change", which screen readers hear with
 * the label ("Change Delivery"). layout "rows" puts the value beside its label, "line" puts short facts side
 * by side, each under its label. display draws a value that is more than text: a function that gets the item.
 */
export function DescriptionList({ items, layout = "rows", display, className, ...rest }) {
  return (
    <dl {...rest} className={cx("jn-facts", layout !== "rows" && `jn-facts--${layout}`, className)}>
      {items.map(item => (
        <div key={item.label} className="jn-facts__item">
          <dt className="jn-facts__label">{item.label}</dt>
          <dd className="jn-facts__value">{display ? display(item) : item.value}</dd>
          {item.href && item.action && <dd className="jn-facts__action"><AppLink href={item.href}>{item.action}<span className="jn-sr">{` ${item.label}`}</span></AppLink></dd>}
        </div>
      ))}
    </dl>
  );
}
