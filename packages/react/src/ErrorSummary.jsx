import { useEffect, useRef } from "react";
import { createErrorSummary, fieldHref } from "@codecaros/joinery-core/behaviors/error-summary.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Error summary: after a failed submit, every problem of the form as a link to its field, at the top of
 * main above the h1. errors: [{ field, text }], field is the input's id, text the same words as the
 * message at the field. It takes focus when it appears, also for a single error, and again whenever
 * attempt changes (count failed submits in it). Renders nothing without errors. id is required: it
 * names the summary by its heading.
 */
export function ErrorSummary({ id, title = "There is a problem", errors = [], attempt = 0, className, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const shown = errors.length > 0;
  useEffect(() => {
    if (!shown || !ref.current) return;
    const summary = createErrorSummary(ref.current);
    return () => summary.destroy();
  }, [shown, attempt]);
  if (!shown) return null;
  return (
    <div {...rest} ref={refs} id={id} className={cx("jn-error-summary", className)} role="group" aria-labelledby={`${id}-title`} tabIndex={-1}>
      <div className="jn-error-summary__body" role="alert">
      <h2 className="jn-error-summary__title" id={`${id}-title`}><span className="jn-error-summary__icon" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><rect x="7" y="3" width="2" height="6.5" rx="1" /><circle cx="8" cy="11.75" r="1.25" /></svg></span>{title}</h2>
      <ul className="jn-error-summary__list">
        {errors.map((error, i) => (
          <li key={`${i}-${error.field}`}><a className="jn-error-summary__link" href={fieldHref(error.field)}>{error.text}</a></li>
        ))}
      </ul>
      </div>
    </div>
  );
}
