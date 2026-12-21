<script>
  // Timeline lanes: lanes ([{ label, tone: "plain" | "marker", events: [{ start, end, text }] }]) on one time axis of
  // duration seconds. Each event is a button; onseek(start) when one is activated. label names the whole timeline.
  import { layoutTimeline, placeTimeline } from "@codecaros/joinery-core/behaviors/timeline.js";
  let { label, duration, lanes = [], rangeLabel = "{start} to {end}", onseek, class: className, ...rest } = $props();
  const layout = $derived(layoutTimeline({ duration, lanes, rangeLabel }));
  let el = $state(null);
  $effect(() => { layout; placeTimeline(el); });
</script>

<section {...rest} bind:this={el} class={["jn-timeline", className]} aria-label={label}>
  {#each layout.lanes as lane (lane.label)}
    <div class="jn-timeline__lane">
      <p class="jn-timeline__name"><span class={["jn-timeline__swatch", lane.tone === "marker" && "jn-timeline__swatch--marker"]} aria-hidden="true"></span>{lane.label}</p>
      <ul class="jn-timeline__track" aria-label={lane.label} data-rows={lane.rows}>
        {#each lane.events as e (`${e.start}-${e.text}`)}<li class="jn-timeline__event" data-at={e.at} data-span={e.span} data-row={e.row}><button type="button" class={["jn-timeline__block", lane.tone === "marker" && "jn-timeline__block--marker"]} data-start={e.start} onclick={() => onseek?.(e.start)}><span class="jn-sr">{`${e.label}: `}</span>{e.text}</button></li>{/each}
      </ul>
    </div>
  {/each}
  <div class="jn-timeline__axis" aria-hidden="true">{#each layout.ticks as t (t.time)}<span class="jn-timeline__tick" data-at={t.at}>{t.label}</span>{/each}</div>
</section>
