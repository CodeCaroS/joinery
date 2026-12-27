import { useState } from "react";
import { tabFromKey } from "@codecaros/joinery-core/behaviors/tabs.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * Tabs (APG tabs pattern): panels of one page, one shown at a time. id is required and prefixes the tab and
 * panel ids. label names the tab list. tabs: [{ value, label, content }]; content is the panel's text, or
 * panel(tab) renders richer content. value is the selected tab (the first by default); onChange gets
 * the new one. With onChange and value the app holds the state, otherwise the component does.
 * activation "automatic" selects as the arrow keys move, "manual" only on Enter, Space or a click.
 * Every panel stays in the page, hidden when not selected, so what was typed in it survives.
 * Tab values become part of ids, so they must be id-safe (letters, digits, dashes).
 */
export function Tabs({ id, label, tabs, value, activation = "automatic", onChange, panel, className, ...rest }) {
  const [own, setOwn] = useState(value ?? tabs[0]?.value);
  const wanted = onChange && value !== undefined ? value : own;
  // A selection that is not (or no longer) among the tabs falls back to the first, so one tab stays reachable.
  const selected = tabs.some(t => t.value === wanted) ? wanted : tabs[0]?.value;
  const select = next => { if (next === selected) return; setOwn(next); onChange?.(next); };
  const onKeyDown = event => {
    const tab = tabFromKey(event, event.currentTarget);
    if (!tab) return;
    tab.focus();
    if (activation === "automatic") select(tab.dataset.value);
  };
  return (
    <div {...rest} className={cx("jn-tabs", className)} data-activation={activation === "manual" ? "manual" : undefined}>
      <div className="jn-tabs__list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map(tab => (
          <button key={tab.value} type="button" role="tab" className="jn-tabs__tab" id={`${id}-tab-${tab.value}`} data-value={tab.value}
            aria-selected={tab.value === selected ? "true" : "false"} aria-controls={`${id}-panel-${tab.value}`}
            tabIndex={tab.value === selected ? 0 : -1} onClick={() => select(tab.value)}><IconText icons={tab}>{tab.label}</IconText></button>
        ))}
      </div>
      {tabs.map(tab => (
        <div key={tab.value} className="jn-tabs__panel" data-label={typeof tab.label === "string" ? tab.label : undefined} role="tabpanel" id={`${id}-panel-${tab.value}`}
          aria-labelledby={`${id}-tab-${tab.value}`} tabIndex={0} hidden={tab.value !== selected}>
          {panel ? panel(tab) : tab.content}
        </div>
      ))}
    </div>
  );
}
