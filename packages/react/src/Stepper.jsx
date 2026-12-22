import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

const count = (text, n, total) => text.replace("{n}", n).replace("{total}", total);

/**
 * Stepper: the steps of a wizard and where you are. steps: [{ label, href? }]; current is the 0-based index of
 * the current step. Done steps with href link back. countText ("Step {n} of {total}") and doneLabel are the
 * words around it.
 */
export function Stepper({ steps = [], current = 0, label = "Steps", countText = "Step {n} of {total}", doneLabel = "done", className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-stepper", className)}>
      <p className="jn-stepper__count">{count(countText, current + 1, steps.length)}: {steps[current]?.label}</p>
      <ol className="jn-stepper__list" aria-label={label}>
        {steps.map((step, i) => {
          const state = i < current ? "done" : i === current ? "current" : "upcoming";
          const inner = <>
            <span className={cx("jn-stepper__mark", state === "done" && "jn-glyph jn-glyph--check")} aria-hidden="true">{state === "done" ? null : i + 1}</span>
            <span className="jn-stepper__label"><IconText icons={step}>{step.label}</IconText>{state === "done" && <span className="jn-sr">{` (${doneLabel})`}</span>}</span>
          </>;
          return (
            <li key={step.label} className={cx("jn-stepper__step", `jn-stepper__step--${state}`)} aria-current={state === "current" ? "step" : undefined}>
              {state === "done" && step.href ? <a className="jn-stepper__link" href={safeHref(step.href)}>{inner}</a> : inner}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
