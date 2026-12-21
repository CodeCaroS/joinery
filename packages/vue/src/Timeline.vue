<script setup>
// Timeline lanes: lanes ([{ label, tone: "plain" | "marker", events: [{ start, end, text }] }]) on one time axis of
// duration seconds. Each event is a button; emits seek(start) when one is activated. label names the whole timeline.
import { computed, onMounted, onUpdated, ref } from "vue";
import { layoutTimeline, placeTimeline } from "@codecaros/joinery-core/behaviors/timeline.js";
const props = defineProps({ label: { type: String, required: true }, duration: { type: Number, required: true }, lanes: { type: Array, default: () => [] },
  rangeLabel: { type: String, default: "{start} to {end}" } });
const emit = defineEmits(["seek"]);
const layout = computed(() => layoutTimeline({ duration: props.duration, lanes: props.lanes, rangeLabel: props.rangeLabel }));
const el = ref(null);
onMounted(() => placeTimeline(el.value));
onUpdated(() => placeTimeline(el.value));
</script>

<template>
  <section ref="el" class="jn-timeline" :aria-label="label">
    <div v-for="lane in layout.lanes" :key="lane.label" class="jn-timeline__lane">
      <p class="jn-timeline__name"><span :class="['jn-timeline__swatch', lane.tone === 'marker' && 'jn-timeline__swatch--marker']" aria-hidden="true"></span>{{ lane.label }}</p>
      <ul class="jn-timeline__track" :aria-label="lane.label" :data-rows="lane.rows">
        <li v-for="e in lane.events" :key="`${e.start}-${e.text}`" class="jn-timeline__event" :data-at="e.at" :data-span="e.span" :data-row="e.row">
          <button type="button" :class="['jn-timeline__block', lane.tone === 'marker' && 'jn-timeline__block--marker']" :data-start="e.start" @click="emit('seek', e.start)"><span class="jn-sr">{{ e.label }}: </span>{{ e.text }}</button>
        </li>
      </ul>
    </div>
    <div class="jn-timeline__axis" aria-hidden="true"><span v-for="t in layout.ticks" :key="t.time" class="jn-timeline__tick" :data-at="t.at">{{ t.label }}</span></div>
  </section>
</template>
