<script setup>
// Disclosure on native details/summary. Give several the same name to let only one stay open.
defineProps({ summary: { type: String, required: true }, open: Boolean, name: String });
</script>

<template>
  <details class="jn-disclosure" :open="open || undefined" :name="name">
    <summary class="jn-disclosure__summary">{{ summary }}</summary>
    <div class="jn-disclosure__body"><slot /></div>
  </details>
</template>
