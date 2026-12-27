import { useEffect, useLayoutEffect, useRef } from "react";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
import { createSheetDrag } from "@codecaros/joinery-core/behaviors/sheet.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Bottom sheet: a modal native <dialog> at the bottom edge for short, temporary tasks. open drives
 * showModal()/close(); onClose fires on the close button, Escape and a swipe down. One sheet at a time.
 */
export function BottomSheet({ id, title, open = false, closeLabel = "Close", onClose, className, children, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const bar = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) openDialog(dialog);
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // Taken out of the page while open: the focus goes back before the node is gone.
  useLayoutEffect(() => { const dialog = ref.current; return () => leaveDialog(dialog); }, []);
  useEffect(() => {
    const drag = createSheetDrag(ref.current, bar.current, { onDismiss: () => ref.current?.close() });
    return () => drag.destroy();
  }, []);
  return (
    <dialog {...rest} ref={refs} id={id} className={cx("jn-dialog", "jn-sheet", className)} aria-labelledby={`${id}-title`} data-open={open ? "" : undefined}
      onClose={() => onClose?.()}>
      <div className="jn-sheet__bar" ref={bar}>
        <span className="jn-sheet__grabber" aria-hidden="true"></span>
        <h2 className="jn-dialog__title" id={`${id}-title`}>{title}</h2>
        <button type="button" className="jn-sheet__close" aria-label={closeLabel} onClick={() => ref.current?.close()}>
          <span className="jn-glyph jn-glyph--close" aria-hidden="true"></span>
        </button>
      </div>
      <div className="jn-dialog__body">{children}</div>
    </dialog>
  );
}
