export const COPY_TEXTS: { label: string; copied: string; failed: string };
/** How long the confirmation shows, in milliseconds. */
export const COPIED_MS: number;
/** True once the text is on the clipboard, false when the browser refused. */
export function copyText(text: string): Promise<boolean>;
