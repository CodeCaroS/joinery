<script>
  // Toast stack: several short confirmations at once. toasts is the app's list [{ id, message }], oldest
  // first; the first max (3) show, the rest wait hidden and appear as earlier ones go. Each runs its own
  // countdown (paused under the pointer or focus) and calls onexpire(id); the app then takes it out of the
  // list. One live region announces each toast once, when it appears. Never for errors.
  import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
  let { toasts = [], max = 3, duration = 4000, onexpire, class: className, ...rest } = $props();
  // Runs while the box is shown, stops when it is hidden or removed.
  function countdown(el, params) {
    let running = null;
    const sync = ({ id, shown }) => {
      if (shown && !running) running = createCountdown(el, duration, () => onexpire?.(id));
      if (!shown && running) { running.stop(); running = null; }
    };
    sync(params);
    return { update: sync, destroy: () => running?.stop() };
  }
</script>

<div {...rest} class={["jn-toast", "jn-toast--plain", "jn-toasts", className]} role="status" aria-atomic="false" aria-relevant="additions" data-duration={duration} data-max={max}>
  {#each toasts as t, i (t.id)}<div class="jn-toast__box" data-id={t.id} hidden={i >= max} use:countdown={{ id: t.id, shown: i < max }}><p class="jn-toast__message">{t.message}</p></div>{/each}
</div>
