export type HoldState = "idle" | "holding" | "asking" | "done";
export const HOLD_KEYS: string[];
/** What a screen reader should hear when the state changes. */
export function holdSpeech(el: Element, state: HoldState, confirmedLabel?: string): string;
/** True when a pointer event is no longer over the button. */
export function pointerOutside(el: Element, event: PointerEvent): boolean;
/** Hold to confirm as a state machine; pointer, keys and clicks are wired by the caller. */
export function createHold(options?: {
  duration?: number; onConfirm?: () => void; onChange?: (state: HoldState) => void; resetAfter?: number; gap?: number;
}): {
  readonly state: HoldState;
  start(options?: { key?: boolean }): void;
  cancel(): void;
  press(): void;
  keyUp(): void;
  /** Takes a hold or the question back; true if there was one. */
  leave(): boolean;
  destroy(): void;
};
