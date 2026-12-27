export const SAFE_SCHEMES: string[];
/** The href when it is relative or http, https, mailto or tel; undefined for javascript:, data: and the rest. */
export function safeHref(href: string | null | undefined): string | undefined;
/** True for a link to another page of the app itself. */
export function isAppLink(href: unknown): boolean;
