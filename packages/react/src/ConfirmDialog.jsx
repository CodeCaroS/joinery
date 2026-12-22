import { useRef } from "react";
import { Dialog } from "./Dialog.jsx";
import { Button } from "./Button.jsx";
import { cx } from "./cx.js";

/**
 * Confirmation dialog. title asks the question and names the thing ("Delete notes.txt?"), the body says the
 * consequence, and both buttons name an outcome ("Keep file", "Delete file"), never OK and Cancel.
 * The safe answer comes first, so it is what showModal() focuses; nothing is pre-selected on the risky one.
 * iconStart and iconEnd put an icon on the confirming button. onConfirm and onCancel (also on Escape) each fire once; set open to false in both.
 */
export function ConfirmDialog({ id, title, open = false, confirmLabel, cancelLabel, iconStart, iconEnd, onConfirm, onCancel,
  className, children, ...rest }) {
  const decided = useRef(false);
  const choose = fn => { decided.current = true; fn?.(); };
  return (
    <Dialog {...rest} id={id} title={title} open={open} closeLabel={null} className={cx("jn-confirm", className)}
      onClose={() => { if (!decided.current) onCancel?.(); decided.current = false; }}
      actions={<>
        <Button variant="secondary" onClick={() => choose(onCancel)}>{cancelLabel}</Button>
        <Button variant="danger" iconStart={iconStart} iconEnd={iconEnd} onClick={() => choose(onConfirm)}>{confirmLabel}</Button>
      </>}>
      {children}
    </Dialog>
  );
}
