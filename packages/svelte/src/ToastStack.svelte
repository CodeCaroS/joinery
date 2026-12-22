<script>
  // Toast stack: several short confirmations at once. toasts is the app's list [{ id, message }], oldest
  // first; the first max (3) show, the rest wait hidden and appear as earlier ones go. Each runs its own
  // countdown (paused under the pointer or focus) and calls onexpire(id); the app then takes it out of the
  // list. One live region announces each toast once, when it appears. duration 0 has no
  // time limit: each toast stays, with a button (dismissLabel) that calls onexpire(id). Never for errors.
  import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
  let { toasts = [], max = 3, duration = 4000, dismissLabel = "Dismiss", onexpire, class: className, ...rest } = $props();
  // Runs while the box is shown, stops when it is hidden or removed.
  function countdown(el, params) {
    let running = null;
    el.returnFocus = () => running?.returnFocus();
    const sync = ({ id, shown }) => {
      if (shown && !running) running = createCountdown(el, duration, () => onexpire?.(id));
      if (!shown && running) { running.stop(); running = null; }
    };
    sync(params);
    return { update: sync, destroy: () => running?.stop() };
  }
  const dismiss = (event, id) => { event.currentTarget.parentElement.returnFocus?.(); onexpire?.(id); };
</script>

<div {...rest} class={["jn-toast", "jn-toast--plain", "jn-toasts", className]} role="status" aria-atomic="false" aria-relevant="additions" data-duration={duration} data-max={max}>
  {#each toasts as t, i (t.id)}<div class="jn-toast__box" data-id={t.id} hidden={i >= max} use:countdown={{ id: t.id, shown: i < max }}><p class="jn-toast__message">{t.message}</p>{#if duration === 0}<button type="button" class="jn-toast__dismiss" aria-label={`${dismissLabel}: ${t.message}`} onclick={event => dismiss(event, t.id)}>{dismissLabel}</button>{/if}</div>{/each}
</div>
