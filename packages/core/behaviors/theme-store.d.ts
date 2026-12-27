export type Scheme = "light" | "dark" | "system";
export interface ThemeChoice { theme: string; scheme: Scheme }
interface StoreOptions { key?: string; storage?: Pick<Storage, "getItem" | "setItem"> }
export const SCHEMES: Scheme[];
export const STORAGE_KEY: string;
export const DEFAULT_THEMES: { value: string; label: string }[];
/** The stored choice, or the first theme and "system". themes: the values that are allowed. */
export function readTheme(options?: StoreOptions & { themes?: readonly string[] }): ThemeChoice;
/** Stores the choice; when the browser refuses, it is only not remembered. */
export function saveTheme(choice: ThemeChoice, options?: StoreOptions): void;
/** Applies a choice to the page in one frame. */
export function applyTheme(choice: Partial<ThemeChoice>, root?: HTMLElement): Promise<void>;
