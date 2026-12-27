/** Sets data-theme and data-scheme in one frame, without a fade. "" or "plain" and "system" remove the attribute. */
export function setTheme(root?: HTMLElement, values?: { theme?: string; scheme?: string }): Promise<void>;
