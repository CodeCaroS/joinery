export interface ShortcutOptions {
  /** True on Mac, iPhone and iPad: "Mod" is Command there. Found out from the browser when left out. */
  apple?: boolean;
}
export function isApple(navigator?: Navigator): boolean;
/** "Mod+Shift+K" in its parts. */
export function parseShortcut(shortcut: string): { modifiers: string[]; key: string };
/** As people see it: "⌘⇧K" on a Mac, "Ctrl+Shift+K" elsewhere. */
export function formatShortcut(shortcut: string, options?: ShortcutOptions): string;
/** The keys one by one, as Kbd draws them. */
export function shortcutKeys(shortcut: string, options?: ShortcutOptions): string[];
/** The value of aria-keyshortcuts. */
export function ariaKeyShortcuts(shortcut: string, options?: ShortcutOptions): string;
/** In words, as a screen reader should say it: "Command Shift K". */
export function speakShortcut(shortcut: string, options?: ShortcutOptions): string;
/** True when the keydown event is that shortcut. One without a modifier never fires while the person types in a field. */
export function matchesShortcut(event: KeyboardEvent, shortcut: string, options?: ShortcutOptions): boolean;
