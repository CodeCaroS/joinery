export const DIRECTIONS: readonly ["forward", "back"];
/** Runs update() inside a view transition where the browser has one; at once without it or under reduced motion. The promise resolves at the end. */
export function changeView(update: () => unknown, options?: { direction?: "forward" | "back" }): Promise<void>;
