<script>
  // Hold-to-confirm for destructive actions. onconfirm runs once the button was held for `duration` ms.
  import { onDestroy } from "svelte";
  import { createHold, HOLD_KEYS, pointerOutside } from "@codecaros/joinery-core/behaviors/hold.js";
  import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";

  let { duration = 1200, onconfirm, hint = "Press and hold to confirm.", class: className, children, ...rest } = $props();
  let state = $state("idle");
  // svelte-ignore state_referenced_locally
  const hold = createHold({ duration, onChange: s => { state = s; }, onConfirm: () => onconfirm?.() });
  onDestroy(() => hold.destroy());
  let el = $state(null);
  $effect(() => setVar(el, "--jn-hold-duration", `${duration}ms`));

  function move(event) { if (pointerOutside(event.currentTarget, event)) hold.cancel(); }
  function keydown(event) { if (HOLD_KEYS.includes(event.key) && !event.repeat) { event.preventDefault(); hold.start(); } }
  function keyup(event) { if (HOLD_KEYS.includes(event.key)) hold.cancel(); }
</script>

<button
  {...rest}
  bind:this={el}
  type="button"
  class={["jn-button", "jn-button--danger", "jn-hold", className]}
  data-state={state}
  data-duration={duration}
  onpointerdown={() => hold.start()}
  onpointermove={move}
  onpointerup={() => hold.cancel()}
  onpointercancel={() => hold.cancel()}
  onpointerleave={() => hold.cancel()}
  onkeydown={keydown}
  onkeyup={keyup}
  onblur={() => hold.cancel()}
  oncontextmenu={event => event.preventDefault()}
><span class="jn-hold__fill" aria-hidden="true"></span><span class="jn-button__label">{@render children?.()}</span><span class="jn-sr">{hint}</span></button>
