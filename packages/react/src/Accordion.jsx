import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * Accordion: a stack of native disclosures; several can be open at once, so people can compare.
 * A name (unique on the page) makes it exclusive: opening one closes the others (the HTML name attribute on details). items: [{ summary, content, open? }];
 * content is the panel's text, or panel(item) renders richer content.
 * The browser holds the open state; onToggle({ index, open }) reports it.
 */
export function Accordion({ name, items, panel, onToggle, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-accordion", className)}>
      {items.map((item, i) => (
        <details key={i} className="jn-disclosure" name={name} open={item.open || undefined}
          onToggle={event => onToggle?.({ index: i, open: event.currentTarget.open })}>
          <summary className="jn-disclosure__summary"><IconText icons={item}>{item.summary}</IconText></summary>
          <div className="jn-disclosure__body">{panel ? panel(item) : item.content}</div>
        </details>
      ))}
    </div>
  );
}
