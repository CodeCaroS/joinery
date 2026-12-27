export type ColorName =
  | "paper" | "ink" | "quiet" | "line" | "edge" | "soft" | "raised" | "marker" | "marker-text" | "marker-edge" | "accent" | "on-accent"
  | "error" | "ok" | "code-keyword" | "code-string" | "code-literal";
type CodeColorName = "code-keyword" | "code-string" | "code-literal";
export type Corners = "sharp" | "slight" | "round";
export interface Theme {
  name: string; label: string; description: string; font?: string; corners?: Corners;
  /** Per color the light and the dark value. */
  colors: Record<ColorName, [light: string, dark: string]>;
}
export const COLOR_NAMES: ColorName[];
export const CODE_COLOR_NAMES: ColorName[];
/** What a theme may be called: lowercase letters, digits and dashes. */
export const NAME_PATTERN: RegExp;
export const CORNERS: Record<Corners, { s: string; m: string; l: string }>;
/** The pairs every theme keeps: foreground, background, lowest ratio, why. */
export const CONTRAST_PAIRS: [fg: ColorName, bg: ColorName, min: number, why: string][];
export const SHADOW_RAISED: string;
export function hexToOklch(hex: string): { l: number; c: number; h: number };
export function oklchToHex(color: { l: number; c: number; h: number }): string;
/** Fills in the code colors a theme leaves out. */
export function withCodeColors<T extends { colors: Omit<Theme["colors"], CodeColorName> & Partial<Theme["colors"]> }>(theme: T): T & { colors: Theme["colors"] };
export function tintShadowColor(color: string, ink?: string): string;
export function tintShadow(shadow: string, ink?: string): string;
/** A full theme from one accent color, with every pair checked for contrast. */
export function createTheme(options: { name: string; accent: string; label?: string; marker?: string; font?: string; corners?: Corners; description?: string }): Theme;
/** The CSS of a theme: a [data-theme] block. */
export function themeCss(theme: Theme, options?: { selector?: string; prefix?: string }): string;
/** The WCAG contrast ratio of two #rrggbb colors. */
export function contrast(a: string, b: string): number;
/** The pairs joinery promises that one scheme's colors miss. */
export function contrastFailures(colors: Partial<Record<ColorName, string>>): { fg: ColorName; bg: ColorName; min: number; why: string; ratio: number }[];
