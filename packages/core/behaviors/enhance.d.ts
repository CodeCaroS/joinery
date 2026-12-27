/** What an enhanced element carries: read and change its state, or take its behavior off. */
export interface JoineryControl {
  get(key: string): any;
  set(key: string, value: unknown): void;
  destroy(): void;
}
declare global {
  interface Element { joinery?: JoineryControl }
}
/** Wires every joinery component under root that isn't wired yet. Components report with bubbling "joinery:<event>" events. */
export function enhance(root?: Document | Element): { elements: Element[]; destroy: () => void };
