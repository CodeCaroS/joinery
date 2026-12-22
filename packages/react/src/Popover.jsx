import { useEffect, useRef } from "react";
import { syncPopover, onPopoverClose } from "@codecaros/joinery-core/behaviors/popover.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * Popover: a button and a non-modal layer on the native Popover API. The button opens and closes it;
 * Escape and a click beside it close it, and focus goes back to the button. open lets the app open it too;
 * onClose fires whenever it closes. For menus and small forms, never for a decision the user must make.
 */
export function Popover({ id, label, open = false, variant = "secondary", iconStart, iconEnd, onClose, className, children, ...rest }) {
  const panel = useRef(null);
  const trigger = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => onPopoverClose(panel.current, () => close.current?.()), []);
  useEffect(() => { syncPopover(panel.current, trigger.current, open); }, [open]);
  return (
    <div {...rest} className={cx("jn-popover", className)} data-open={open ? "" : undefined}>
      <button type="button" ref={trigger} className={cx("jn-button", `jn-button--${variant}`, "jn-popover__trigger")} popoverTarget={id}>
        <span className="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{label}</IconText></span>
      </button>
      <div ref={panel} id={id} className="jn-popover__panel" popover="auto">{children}</div>
    </div>
  );
}
