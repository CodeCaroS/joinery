import { useEffect, useRef } from "react";
import { cx } from "./cx.js";

/**
 * Modal dialog on native <dialog>. open drives showModal()/close(); onClose fires on Escape and close().
 * id is required: it ties the title to the dialog. actions go in the footer, primary action last.
 */
export function Dialog({ id, title, open = false, onClose, actions, className, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog {...rest} ref={ref} id={id} className={cx("jn-dialog", className)} aria-labelledby={`${id}-title`} data-open={open ? "" : undefined}
      onClose={() => onClose?.()}>
      <h2 className="jn-dialog__title" id={`${id}-title`}>{title}</h2>
      <div className="jn-dialog__body">{children}</div>
      {actions && <div className="jn-dialog__actions">{actions}</div>}
    </dialog>
  );
}
