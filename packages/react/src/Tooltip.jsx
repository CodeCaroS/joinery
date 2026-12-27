import { useEffect, useRef } from "react";
import { createTooltip } from "@codecaros/joinery-core/behaviors/tooltip.js";
import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Tooltip around one trigger (a button or link): a short label, shown on hover after a delay and at once on
 * keyboard focus. shortcut (written with Mod) is shown in the bubble and set as aria-keyshortcuts.
 * Never the only place for something the user needs: touch screens have no hover.
 */
export function Tooltip({ id, text, shortcut, apple, delay, skip, className, children, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const mac = apple ?? isApple();
  useEffect(() => {
    const tip = createTooltip(ref.current, { delay, skip });
    return () => tip.destroy();
  }, [delay, skip]);
  return (
    <span {...rest} ref={refs} className={cx("jn-tooltip", className)} data-delay={delay} data-skip={skip}>
      {children}
      <span className="jn-tooltip__bubble" id={id} role="tooltip"
        data-keyshortcuts={shortcut ? ariaKeyShortcuts(shortcut, { apple: mac }) : undefined}>
        {text}
        {shortcut && <kbd className="jn-kbd" aria-hidden="true">{formatShortcut(shortcut, { apple: mac })}</kbd>}
      </span>
    </span>
  );
}
