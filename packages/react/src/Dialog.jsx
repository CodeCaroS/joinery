import { useEffect, useLayoutEffect, useRef } from "react";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Modal dialog on native <dialog>. open drives showModal()/close(); onClose fires on Escape and close().
 * id is required: it ties the title to the dialog. actions go in the footer, primary action last. The close
 * button (✕, named by closeLabel) is there, as touch screens have no Escape key; closeLabel={null} leaves it
 * out, only for dialogs whose own actions include a way out (ConfirmDialog's Cancel). size "wide" is for an
 * editor or two columns; one question or a few fields read better at the default width.
 */
export function Dialog({ id, title, open = false, closeLabel = "Close", size = "default", onClose, actions, className, children, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) openDialog(dialog);
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // Taken out of the page while open: the focus goes back before the node is gone.
  useLayoutEffect(() => { const dialog = ref.current; return () => leaveDialog(dialog); }, []);
  return (
    <dialog {...rest} ref={refs} id={id} className={cx("jn-dialog", size !== "default" && `jn-dialog--${size}`, className)} aria-labelledby={`${id}-title`} data-open={open ? "" : undefined}
      onClose={() => onClose?.()}>
      {closeLabel ? (
        <div className="jn-dialog__bar">
          <h2 className="jn-dialog__title" id={`${id}-title`}>{title}</h2>
          <button type="button" className="jn-dialog__close" aria-label={closeLabel} onClick={() => ref.current?.close()}><span className="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
        </div>
      ) : <h2 className="jn-dialog__title" id={`${id}-title`}>{title}</h2>}
      <div className="jn-dialog__body">{children}</div>
      {actions && <div className="jn-dialog__actions">{actions}</div>}
    </dialog>
  );
}
