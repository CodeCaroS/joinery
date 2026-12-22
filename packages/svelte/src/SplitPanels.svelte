<script>
  // SplitPanels: two panes side by side with a separator people move with the pointer or the keyboard.
  // id prefixes the pane ids; label names the separator. The snippets start and end are the panes. value
  // is the first pane's share in percent (default 50), kept between min and max; step is how far an arrow
  // key moves it; onchange gets each new value. Below 40rem the panes stack and the separator goes.
  import { createSplit } from "@codecaros/joinery-core/behaviors/split.js";
  let { id, label, start, end, value = 50, min = 20, max = 80, step = 5, onchange, class: className, ...rest } = $props();
  let root;
  let split;
  $effect(() => {
    void [min, max, step];
    split = createSplit(root, { onChange: v => onchange?.(v) });
    return () => split.destroy();
  });
  // A new value from the app moves the separator; the Enter position follows it.
  $effect(() => { split?.set(value); });
</script>

<div {...rest} bind:this={root} class={["jn-split", className]} data-step={step}>
  <div class="jn-split__pane" id="{id}-start">{#if typeof start === "function"}{@render start()}{:else}{start ?? ""}{/if}</div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (a window splitter is a focusable separator, WAI-ARIA APG) -->
  <div class="jn-split__separator" role="separator" tabindex="0" aria-label={label} aria-orientation="vertical"
    aria-controls="{id}-start" aria-valuenow={value} aria-valuetext="{value}%" aria-valuemin={min} aria-valuemax={max}><span class="jn-split__step" data-step="-1" aria-hidden="true"></span><span class="jn-split__step" data-step="1" aria-hidden="true"></span></div>
  <div class="jn-split__pane" id="{id}-end">{#if typeof end === "function"}{@render end()}{:else}{end ?? ""}{/if}</div>
</div>
