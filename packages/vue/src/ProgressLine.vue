<script setup>
// Progress line. value 0 to 100; leave it out while the amount is unknown. The fill is set through the CSSOM,
// not a style attribute, so a strict Content Security Policy needs no 'unsafe-inline' for it.
import { computed, ref, watchEffect } from "vue";
import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";
const props = defineProps({ label: { type: String, required: true }, value: { type: Number, default: undefined } });
const known = computed(() => typeof props.value === "number");
const pct = computed(() => (known.value ? Math.min(100, Math.max(0, props.value)) : undefined));
const el = ref(null);
watchEffect(() => setVar(el.value, "--jn-progress", known.value ? `${pct.value}%` : undefined), { flush: "post" });
</script>

<template>
  <div
    ref="el"
    :class="['jn-progress', !known && 'jn-progress--indeterminate']"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="known ? String(pct) : undefined"
  ><span class="jn-progress__fill"></span></div>
</template>
