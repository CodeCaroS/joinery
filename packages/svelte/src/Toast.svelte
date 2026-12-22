<script>
  // Toast: a short confirmation that needs no answer ("Copied", "Saved"). Like UndoToast without Undo:
  // the live region is always rendered, the box shows while open, and onexpire fires when the time is up.
  // The time stops while the pointer rests on it. duration 0 has no time limit: the box
  // stays, with a button (dismissLabel) that calls onexpire. Never for errors or anything the user must act on.
  import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
  let { open = false, message, duration = 4000, dismissLabel = "Dismiss", onexpire, class: className, ...rest } = $props();
  let box = $state(null);
  let countdown = null;
  $effect(() => {
    if (!open || !box) return;
    countdown = createCountdown(box, duration, () => onexpire?.());
    return () => countdown?.stop();
  });
  const dismiss = () => { countdown?.returnFocus(); onexpire?.(); };
</script>

<div {...rest} class={["jn-toast", "jn-toast--plain", className]} role="status" data-duration={duration}>
  {#if open}<div class="jn-toast__box" bind:this={box}><p class="jn-toast__message">{message}</p>{#if duration === 0}<button type="button" class="jn-toast__dismiss" onclick={dismiss}>{dismissLabel}</button>{/if}</div>{/if}
</div>
