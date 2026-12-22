<script>
  // Undo toast: the action has already happened; this says what and offers to take it back for a few seconds.
  // The region is always rendered (a live region must exist before it speaks); the box shows while open.
  // onundo when Undo is pressed, onexpire when the window ends. The timer stops while hovered or focused.
  // Ctrl+Z or Command+Z undoes from anywhere while it is open (undoHint says so to screen readers). duration 0 has
  // no time limit: the box stays, with a button (dismissLabel) that calls onexpire.
  import { createCountdown, onUndoKey, UNDO_DURATION, UNDO_KEYS } from "@codecaros/joinery-core/behaviors/countdown.js";

  let { open = false, message, undoLabel = "Undo", undoHint = "Control Z or Command Z undoes it.", dismissLabel = "Dismiss",
    duration = UNDO_DURATION, onundo, onexpire, class: className, ...rest } = $props();
  let box = $state(null);
  let countdown = null;
  $effect(() => {
    if (!open || !box) return;
    countdown = createCountdown(box, duration, () => onexpire?.());
    const offKey = onUndoKey(box, () => close(onundo));
    return () => { offKey(); countdown?.stop(); };
  });
  const close = done => { countdown?.returnFocus(); countdown?.stop(); done?.(); };
</script>

<div {...rest} class={["jn-toast", className]} role="status" data-duration={duration}>
  {#if open}
    <div class="jn-toast__box" bind:this={box}>
      <p class="jn-toast__message">{message}<span class="jn-sr">{" "}{undoHint}</span></p>
      <button type="button" class="jn-toast__undo" aria-keyshortcuts={UNDO_KEYS} onclick={() => close(onundo)}>{undoLabel}</button>
      {#if duration === 0}<button type="button" class="jn-toast__dismiss" onclick={() => close(onexpire)}>{dismissLabel}</button>{/if}
    </div>
  {/if}
</div>
