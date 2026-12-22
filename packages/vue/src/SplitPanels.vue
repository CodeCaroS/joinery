<script setup>
// SplitPanels: two panes side by side with a separator people move with the pointer or the keyboard.
// id prefixes the pane ids; label names the separator. The slots "start" and "end" (or the text
// props start and end) are the panes. value is
// the first pane's share in percent (default 50), kept between min and max; step is how far an arrow key
// moves it; @change gets each new value. Below 40rem the panes stack and the separator goes.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { createSplit } from "@codecaros/joinery-core/behaviors/split.js";
const props = defineProps({
  id: { type: String, required: true }, label: { type: String, required: true }, start: String, end: String,
  value: { type: Number, default: 50 }, min: { type: Number, default: 20 }, max: { type: Number, default: 80 }, step: { type: Number, default: 5 },
});
const emit = defineEmits(["change"]);
const root = ref(null);
let split;
const wire = () => { split?.destroy(); split = createSplit(root.value, { onChange: v => emit("change", v) }); };
onMounted(wire);
watch(() => [props.min, props.max, props.step], () => queueMicrotask(wire));
watch(() => props.value, v => queueMicrotask(() => split?.set(v)));
onBeforeUnmount(() => split?.destroy());
</script>

<template>
  <div ref="root" class="jn-split" :data-step="step">
    <div class="jn-split__pane" :id="`${id}-start`"><slot name="start">{{ start }}</slot></div>
    <div class="jn-split__separator" role="separator" tabindex="0" :aria-label="label" aria-orientation="vertical"
      :aria-controls="`${id}-start`" :aria-valuenow="value" :aria-valuetext="`${value}%`" :aria-valuemin="min" :aria-valuemax="max"><span class="jn-split__step" data-step="-1" aria-hidden="true"></span><span class="jn-split__step" data-step="1" aria-hidden="true"></span></div>
    <div class="jn-split__pane" :id="`${id}-end`"><slot name="end">{{ end }}</slot></div>
  </div>
</template>
