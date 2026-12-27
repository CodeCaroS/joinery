export interface MatchOptions {
  /** Ignores accents too: "zurich" finds "Zürich". */
  fold?: boolean;
}
export function highlightSupported(): boolean;
/** Start and end of every match in a text. */
export function foldedMatches(text: string, needle: string): [number, number][];
export function findRanges(root: Element, query: string, options?: MatchOptions): Range[];
/** Marks every match in root without touching the DOM. supported is false where the browser cannot paint it. */
export function highlightMatches(root: Element, query: string, options?: MatchOptions & { name?: string }): { count: number; supported: boolean; clear: () => void };
