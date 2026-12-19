<script setup>
// Progress line. value 0 to 100; leave it out while the amount is unknown.
import { computed } from "vue";
const props = defineProps({ label: { type: String, required: true }, value: { type: Number, default: undefined } });
const known = computed(() => typeof props.value === "number");
const pct = computed(() => (known.value ? Math.min(100, Math.max(0, props.value)) : undefined));
// Spread so that no empty style attribute is rendered while the value is unknown.
const fill = computed(() => (known.value ? { style: { "--jn-progress": `${pct.value}%` } } : {}));
</script>

<template>
  <div
    :class="['jn-progress', !known && 'jn-progress--indeterminate']"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="known ? String(pct) : undefined"
    v-bind="fill"
  ><span class="jn-progress__fill"></span></div>
</template>
