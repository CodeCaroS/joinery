import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { ProgressLine } from "./ProgressLine.jsx";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * List row (an <li>): state word, title (a link with href), source line, progress, error, hint, actions (children).
 * state: "neutral" | "running" | "failed" | "ok". progress: 0 to 100, null while the amount is unknown, or left out.
 */
export function ListRow({ state = "neutral", stateLabel, title, href, source, progress, progressLabel = "{title}: progress", error, hint, iconStart, iconEnd, className, children, ...rest }) {
  const bar = progress !== undefined && progress !== false;
  return (
    <li {...rest} className={cx("jn-row", className)}>
      <span className={cx("jn-status", `jn-status--${state}`, "jn-row__state")}>{stateLabel}</span>
      <div className="jn-row__body">
        <p className="jn-row__title">{href ? <a className="jn-row__link" href={safeHref(href)}><IconText icons={{ iconStart, iconEnd }}>{title}</IconText></a> : <IconText icons={{ iconStart, iconEnd }}>{title}</IconText>}</p>
        {source && <p className="jn-row__source">{source}</p>}
        {bar && <ProgressLine className="jn-row__progress" label={progressLabel.split("{title}").join(title)} value={typeof progress === "number" ? progress : undefined} />}
        {error && <p className="jn-row__error">{error}</p>}
        {hint && <p className="jn-row__hint">{hint}</p>}
      </div>
      {children && <div className="jn-row__actions">{children}</div>}
    </li>
  );
}
