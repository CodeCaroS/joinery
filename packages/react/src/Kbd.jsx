import { formatShortcut, speakShortcut, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { cx } from "./cx.js";

/**
 * Kbd: a keyboard shortcut in running text ("Press Ctrl+K to search"). shortcut is written with Mod, as
 * everywhere in joinery, and shown per platform (⌘K on a Mac, Ctrl+K elsewhere); apple overrides the
 * guess, e.g. for server rendering. The signs are hidden from screen readers, which hear the keys in words.
 * Next to the control a shortcut triggers (menu entry, tooltip), Menu and Tooltip show it themselves.
 */
export function Kbd({ shortcut, apple, className, ...rest }) {
  const mac = apple ?? isApple();
  return (
    <kbd {...rest} className={cx("jn-kbd", className)}>
      <span aria-hidden="true">{formatShortcut(shortcut, { apple: mac })}</span>
      <span className="jn-sr">{speakShortcut(shortcut, { apple: mac })}</span>
    </kbd>
  );
}
