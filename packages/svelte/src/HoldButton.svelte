<script>
  // Hold-to-confirm for destructive actions. onconfirm runs once the button was held for `duration` ms. A
  // shorter press, or the plain click of a screen reader, voice or switch control, asks instead: the label then
  // starts with confirmLabel and a second press confirms. Screen readers hear the question and, after it, confirmedLabel
  // with the action.
  import { onDestroy, onMount } from "svelte";
  import { createAnnouncer } from "@codecaros/joinery-core/behaviors/announce.js";
  import { createHold, HOLD_KEYS, holdSpeech, pointerOutside } from "@codecaros/joinery-core/behaviors/hold.js";
  import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";
  import IconText from "./IconText.svelte";

  let { duration = 1200, onconfirm, hint = "Press and hold to confirm, or press twice.", confirmLabel = "Confirm:", confirmedLabel = "Confirmed:", iconStart, iconEnd, class: className, children, ...rest } = $props();
  let state = $state("idle");
  let el = $state(null);
  let announce = null;
  onMount(() => { announce = createAnnouncer(el); });
  // svelte-ignore state_referenced_locally
  const hold = createHold({ duration, onChange: s => { state = s; if (el) announce?.(holdSpeech(el, s, confirmedLabel)); }, onConfirm: () => onconfirm?.() });
  onDestroy(() => hold.destroy());
  $effect(() => setVar(el, "--jn-hold-duration", `${duration}ms`));

  function move(event) { if (pointerOutside(event.currentTarget, event)) hold.cancel(); }
  function click(event) { event.currentTarget.focus(); hold.press(); rest.onclick?.(event); }
  function keydown(event) {
    if (HOLD_KEYS.includes(event.key)) { event.preventDefault(); if (!event.repeat) hold.start({ key: true }); }
    if (event.key === "Escape" && hold.leave()) event.preventDefault();
  }
  function keyup(event) { if (HOLD_KEYS.includes(event.key)) { event.preventDefault(); hold.keyUp(); } }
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
  onclick={click}
  onpointercancel={() => hold.cancel()}
  onpointerleave={() => hold.cancel()}
  onkeydown={keydown}
  onkeyup={keyup}
  onblur={() => hold.leave()}
  oncontextmenu={event => event.preventDefault()}
><span class="jn-hold__fill" aria-hidden="true"></span><span class="jn-button__label"><span class="jn-hold__ask">{confirmLabel}{" "}</span><IconText icons={{ iconStart, iconEnd }}>{@render children?.()}</IconText></span><span class="jn-sr">{hint}</span></button>
