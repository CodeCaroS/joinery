import { useEffect, useRef, useState } from "react";
import { initials, imageFailed } from "@codecaros/joinery-core/behaviors/avatar.js";
import { cx } from "./cx.js";

/**
 * Avatar: a person's picture, or their initials when there is none or it fails to load. name is read as the
 * avatar's name (role=img); the picture itself has empty alt, so the name is said once whatever loads.
 * decorative hides it from screen readers when the name is written right beside it. size "m" (44px) or "s" (24px).
 */
export function Avatar({ name, src, size = "m", decorative = false, className, ...rest }) {
  const [failed, setFailed] = useState(false);
  const img = useRef(null);
  // A new picture gets a new chance; one that failed before hydration is caught on mount.
  useEffect(() => { setFailed(imageFailed(img.current)); }, [src]);
  return (
    <span {...rest} className={cx("jn-avatar", size !== "m" && `jn-avatar--${size}`, className)}
      role={decorative ? undefined : "img"} aria-label={decorative ? undefined : name} aria-hidden={decorative ? "true" : undefined}>
      <span className="jn-avatar__initials" aria-hidden="true">{initials(name)}</span>
      {src && !failed && <img ref={img} className="jn-avatar__img" src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />}
    </span>
  );
}
