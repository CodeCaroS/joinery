<script setup>
// Range slider: v-model is a number (one thumb) or [low, high] (two thumbs that cannot pass each other).
// label names the group; lowLabel / highLabel name the thumbs. format ("{value} €") is shown below the track
// and read as each thumb's value; toText joins low and high.
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import { rangeValues, rangeText, moveThumb, placeRange, createRangeTrack } from "@codecaros/joinery-core/behaviors/range.js";
const props = defineProps({
  label: { type: String, required: true }, modelValue: { type: [Number, Array], default: 0 },
  min: { type: Number, default: 0 }, max: { type: Number, default: 100 }, step: { type: Number, default: 1 },
  lowLabel: { type: String, default: "Minimum" }, highLabel: { type: String, default: "Maximum" },
  format: { type: String, default: "{value}" }, toText: { type: String, default: "to" },
});
const emit = defineEmits(["update:modelValue"]);
const values = computed(() => rangeValues(props.modelValue));
const names = computed(() => (values.value.length === 2 ? [props.lowLabel, props.highLabel] : [props.label]));
const track = ref(null);
watchEffect(() => { values.value; placeRange(track.value); }, { flush: "post" });
let taps;
onMounted(() => { taps = createRangeTrack(track.value); });
onBeforeUnmount(() => taps?.destroy());
function move(i, event) {
  const next = moveThumb(values.value, i, event.target.value);
  event.target.value = String(next[i]);
  emit("update:modelValue", values.value.length === 2 ? next : next[0]);
  placeRange(track.value);
}
</script>

<template>
  <fieldset class="jn-range" :data-format="format" :data-to="toText">
    <legend class="jn-range__legend">{{ label }}</legend>
    <div ref="track" class="jn-range__track">
      <input v-for="(v, i) in values" :key="i" type="range" class="jn-range__input" :aria-label="names[i]" :min="min" :max="max" :step="step"
        :value="v" :aria-valuetext="rangeText(format, v)" @input="move(i, $event)" />
    </div>
    <p class="jn-range__values" aria-hidden="true">{{ values.map(v => rangeText(format, v)).join(` ${toText} `) }}</p>
  </fieldset>
</template>
