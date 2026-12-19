<script setup>
// Stat tile. compare is required on purpose: a number without a comparison changes no decision.
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  compare: { type: String, required: true },
  flag: Boolean,
});
</script>

<template>
  <div :class="['jn-stat', flag && 'jn-stat--flag']">
    <p class="jn-stat__label">{{ label }}</p>
    <p class="jn-stat__value">{{ value }}</p>
    <p class="jn-stat__compare">{{ compare }}</p>
  </div>
</template>
