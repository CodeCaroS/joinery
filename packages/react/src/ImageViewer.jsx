import { useState } from "react";
import { Button } from "./Button.jsx";
import { Dialog } from "./Dialog.jsx";
import { cx } from "./cx.js";

/**
 * ImageViewer: a small button that opens a picture large in a Dialog. title names the dialog and follows the
 * label for screen readers ("Enlarge picture: Pricing calculator"), as several can stand on one page. alt says
 * what the picture shows. On narrow screens the picture keeps a readable width and scrolls inside its own
 * region, named by panLabel. actions go in the footer, for example a link to buy.
 */
export function ImageViewer({ id, title, src, alt, label = "Enlarge picture", panLabel = "Picture", closeLabel = "Close", actions, className, ...rest }) {
  const [open, setOpen] = useState(false);
  return (
    <div {...rest} className={cx("jn-image-viewer", className)}>
      <Button variant="secondary" size="small" aria-label={`${label}: ${title}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>{label}</Button>
      <Dialog id={id} title={title} open={open} closeLabel={closeLabel} onClose={() => setOpen(false)} actions={actions} className="jn-image-viewer__dialog">
        <div className="jn-image-viewer__pan" role="region" aria-label={panLabel} tabIndex={0}><img className="jn-image-viewer__image" src={src} alt={alt} loading="lazy" decoding="async" /></div>
      </Dialog>
    </div>
  );
}
