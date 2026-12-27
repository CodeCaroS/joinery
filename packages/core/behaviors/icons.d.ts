/** An icon font's classes, a Font Awesome icon object, your own paths, or stroke paths on a 24px grid. */
export type IconSource =
  | string
  | readonly string[]
  | { icon: readonly [number, number, ...unknown[]] }
  | { viewBox?: string; paths: readonly string[]; filled?: boolean };
/** Replaces icons by name, or adds names of your own. Call it once, before the first render (on the server too). */
export function setIcons(icons: Record<string, IconSource>): void;
/** How to draw a name; null when no icon has it. */
export function iconDrawing(name: string): { className: string } | { viewBox: string; paths: string[]; filled: boolean } | null;
