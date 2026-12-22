<script>
  // Range slider: bind:value is a number (one thumb) or [low, high] (two thumbs that cannot pass each other).
  // label names the group; lowLabel / highLabel name the thumbs. format ("{value} €") is shown below the track
  // and read as each thumb's value; toText joins low and high. onchange(value) with the same shape as value.
  import { rangeValues, rangeText, moveThumb, placeRange, createRangeTrack } from "@codecaros/joinery-core/behaviors/range.js";
  let { label, value = $bindable(0), min = 0, max = 100, step = 1, lowLabel = "Minimum", highLabel = "Maximum",
        format = "{value}", toText = "to", onchange, class: className, ...rest } = $props();
  const values = $derived(rangeValues(value));
  const names = $derived(values.length === 2 ? [lowLabel, highLabel] : [label]);
  let track = $state(null);
  $effect(() => { values; placeRange(track); });
  $effect(() => createRangeTrack(track).destroy);
  function move(i, event) {
    const next = moveThumb(values, i, event.target.value);
    event.target.value = String(next[i]);
    value = values.length === 2 ? next : next[0];
    onchange?.(value);
  }
</script>

<fieldset {...rest} class={["jn-range", className]} data-format={format} data-to={toText}>
  <legend class="jn-range__legend">{label}</legend>
  <div bind:this={track} class="jn-range__track">
    {#each values as v, i (i)}<input type="range" class="jn-range__input" aria-label={names[i]} {min} {max} {step} value={v} aria-valuetext={rangeText(format, v)} oninput={e => move(i, e)} />{/each}
  </div>
  <p class="jn-range__values" aria-hidden="true">{values.map(v => rangeText(format, v)).join(` ${toText} `)}</p>
</fieldset>
