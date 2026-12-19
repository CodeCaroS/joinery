import { cx } from "./cx.js";

/**
 * Empty state: title says what is missing ("No videos yet"), the text why and how to fill it,
 * action holds at most one primary Button (plus a quiet link if needed). Show it only once loading is over.
 */
export function EmptyState({ title, action, className, children, ...rest }) {
  return (
    <div {...rest} className={cx("jn-empty", className)}>
      <p className="jn-empty__title">{title}</p>
      {children && <p className="jn-empty__text">{children}</p>}
      {action && <div className="jn-empty__actions">{action}</div>}
    </div>
  );
}
