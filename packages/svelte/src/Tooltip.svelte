<script>
  // Tooltip around one trigger (a button or link): a short label, shown on hover after a delay and at once on
  // keyboard focus. shortcut (written with Mod) is shown in the bubble and set as aria-keyshortcuts.
  // Never the only place for something the user needs: touch screens have no hover.
  import { createTooltip } from "@codecaros/joinery-core/behaviors/tooltip.js";
  import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
  let { id, text, shortcut, apple, delay, skip, class: className, children, ...rest } = $props();
  let el = $state();
  const mac = $derived(apple ?? isApple());
  $effect(() => { const tip = createTooltip(el, { delay, skip }); return () => tip.destroy(); });
</script>

<span {...rest} bind:this={el} class={["jn-tooltip", className]} data-delay={delay} data-skip={skip}>{@render children?.()}<span class="jn-tooltip__bubble" {id} role="tooltip"
  data-keyshortcuts={shortcut ? ariaKeyShortcuts(shortcut, { apple: mac }) : undefined}>{text}{#if shortcut}<kbd class="jn-kbd" aria-hidden="true">{formatShortcut(shortcut, { apple: mac })}</kbd>{/if}</span></span>
