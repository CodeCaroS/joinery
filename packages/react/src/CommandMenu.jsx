import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
import { filterCommands, moveActive } from "@codecaros/joinery-core/behaviors/commands.js";
import { isComposing } from "@codecaros/joinery-core/behaviors/keys.js";
import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";
import { IconText } from "./IconText.jsx";

/**
 * Command menu: a modal search over commands ({ id, label, keywords?, shortcut? }). Type to filter,
 * ArrowUp/ArrowDown to move, Enter or a click to run, Escape to close. onRun gets the command id;
 * set open to false in onRun and onClose. Opening it with a shortcut (Mod+K) is the app's job:
 * use matchesShortcut() from @codecaros/joinery-core/behaviors/shortcut.js.
 */
export function CommandMenu({ id, open = false, commands = [], recent = [], label = "Commands",
  placeholder = "Type a command", emptyText = "No command found", runLabel = "Run", apple,
  onRun, onClose, className, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const mac = apple ?? isApple();
  const shown = useMemo(() => filterCommands(commands, query, recent), [commands, query, recent]);
  const current = shown[Math.min(active, shown.length - 1)];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) { setQuery(""); setActive(0); openDialog(dialog); }
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // Taken out of the page while open: the focus goes back before the node is gone.
  useLayoutEffect(() => { const dialog = ref.current; return () => leaveDialog(dialog); }, []);
  useEffect(() => { ref.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" }); }, [active, query]);

  const run = command => { if (command) onRun?.(command.id); };
  const keydown = event => {
    if (isComposing(event)) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive(i => moveActive(Math.min(i, shown.length - 1), event.key === "ArrowDown" ? 1 : -1, shown.length));
    } else if (event.key === "Enter") { event.preventDefault(); run(current); }
  };

  return (
    <dialog {...rest} ref={refs} id={id} className={cx("jn-dialog", "jn-command", className)} aria-label={label} data-open={open ? "" : undefined}
      onClose={() => onClose?.()}>
      <input className="jn-command__input" type="text" role="combobox" aria-label={label} aria-expanded="true"
        aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={current ? `${id}-${current.id}` : undefined}
        placeholder={placeholder} autoComplete="off" value={query}
        onChange={event => { setQuery(event.target.value); setActive(0); }} onKeyDown={keydown} />
      <ul className="jn-command__list" id={`${id}-list`} role="listbox" aria-label={label}>
        {shown.map(command => (
          <li key={command.id} className="jn-command__option" id={`${id}-${command.id}`} role="option"
            aria-selected={command === current ? "true" : "false"} data-id={command.id} data-keywords={command.keywords?.join(",")}
            aria-keyshortcuts={command.shortcut ? ariaKeyShortcuts(command.shortcut, { apple: mac }) : undefined}
            onPointerMove={() => setActive(shown.indexOf(command))} onClick={() => run(command)}>
            <span className="jn-command__label"><IconText icons={command}>{command.label}</IconText></span>
            {command.shortcut && <kbd className="jn-kbd" aria-hidden="true">{formatShortcut(command.shortcut, { apple: mac })}</kbd>}
          </li>
        ))}
      </ul>
      {/* Always there and filled only when nothing matches, so the change is announced. */}
      <p className="jn-command__empty" role="status" data-empty-text={emptyText}>{shown.length ? "" : emptyText}</p>
      <p className="jn-command__footer" aria-hidden="true"><span>{runLabel}</span><kbd className="jn-kbd">{mac ? "↩\uFE0E" : "Enter"}</kbd></p>
    </dialog>
  );
}
