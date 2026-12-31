import { useEffect, useLayoutEffect, useRef } from "react";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
import { AppLink } from "./AppLink.jsx";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";
import { IconText } from "./IconText.jsx";

/**
 * Drawer: a modal side panel on native <dialog>. With items it is the app's navigation and slides in from the
 * inline start edge; without them it shows children, such as the details of a table row, with side="end".
 * items: [{ href, label, current? }]. open drives showModal()/close(); onClose fires on the close button,
 * Escape and a click beside it. With items, children go below the list (account, settings). Close it on route changes.
 */
export function Drawer({ id, title, items, side = "start", open = false, closeLabel = "Close", onClose, className, children, ...rest }) {
  const nav = items?.length > 0;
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
    <dialog {...rest} ref={refs} id={id} className={cx("jn-dialog", "jn-drawer", side === "end" && "jn-drawer--end", className)} aria-labelledby={`${id}-title`} data-open={open ? "" : undefined}
      closedby="any" onClose={() => onClose?.()}>
      <div className="jn-drawer__bar">
        <h2 className="jn-dialog__title" id={`${id}-title`}>{title}</h2>
        <button type="button" className="jn-drawer__close" aria-label={closeLabel} onClick={() => ref.current?.close()}>
          <span className="jn-glyph jn-glyph--close" aria-hidden="true"></span>
        </button>
      </div>
      {nav && <nav className="jn-drawer__nav" aria-labelledby={`${id}-title`}>
        <ul className="jn-drawer__list">
          {items.map(item => (
            <li key={item.href}>
              <AppLink className="jn-drawer__item" href={item.href} aria-current={item.current ? "page" : undefined}><IconText icons={item}>{item.label}</IconText></AppLink>
            </li>
          ))}
        </ul>
      </nav>}
      {children && <div className={nav ? "jn-drawer__footer" : "jn-drawer__body"}>{children}</div>}
    </dialog>
  );
}
