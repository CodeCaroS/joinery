import { useEffect, useRef } from "react";
import { fill, keepFocusIn } from "@codecaros/joinery-core/behaviors/pages.js";
import { Button } from "./Button.jsx";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

export const LOAD_MORE_TEXTS = { status: "Showing {shown} of {total}", statusOpen: "Showing {shown}", more: "Show {step} more", end: "All {total} shown" };

/**
 * Load more: the count so far and a button for the next batch. Leave total out when the server doesn't know
 * it (cursor pagination); set done once the last batch came. onMore asks for the next batch;
 * loading keeps the button's width and blocks double clicks.
 */
export function LoadMore({ shown = 0, total, step = 20, loading = false, done = false, texts, iconStart, iconEnd, onMore, className, ...rest }) {
  const t = { ...LOAD_MORE_TEXTS, ...texts };
  const root = useRef(null);
  const refs = useRefs(root, rest.ref);
  useEffect(() => keepFocusIn(root.current, where => where.querySelector(".jn-more__status")), []);
  const finished = done || (typeof total === "number" && shown >= total);
  const status = finished && typeof total === "number" ? t.end : typeof total === "number" ? t.status : t.statusOpen;
  return (
    <div {...rest} ref={refs} className={cx("jn-more", className)}>
      <p className="jn-more__status" role="status">{fill(status, { shown, total, step })}</p>
      {!finished && <Button variant="secondary" loading={loading} iconStart={iconStart} iconEnd={iconEnd} onClick={() => onMore?.()}>{fill(t.more, { step })}</Button>}
    </div>
  );
}
