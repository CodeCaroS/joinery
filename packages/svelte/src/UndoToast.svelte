<script>
  // Undo toast: the action has already happened; this says what and offers to take it back for a few seconds.
  // The region is always rendered (a live region must exist before it speaks); the box shows while open.
  // onundo when Undo is pressed, onexpire when the window ends. The timer stops while hovered or focused.
  import { createCountdown, UNDO_DURATION } from "@codecaros/joinery-core/behaviors/countdown.js";

  let { open = false, message, undoLabel = "Undo", duration = UNDO_DURATION, onundo, onexpire, class: className, ...rest } = $props();
  let box = $state(null);
  let countdown = null;
  $effect(() => {
    if (!open || !box) return;
    countdown = createCountdown(box, duration, () => onexpire?.());
    return () => countdown?.stop();
  });
  const undo = () => { countdown?.returnFocus(); countdown?.stop(); onundo?.(); };
</script>

<div {...rest} class={["jn-toast", className]} role="status" data-duration={duration}>
  {#if open}
    <div class="jn-toast__box" bind:this={box}>
      <p class="jn-toast__message">{message}</p>
      <button type="button" class="jn-toast__undo" onclick={undo}>{undoLabel}</button>
    </div>
  {/if}
</div>
