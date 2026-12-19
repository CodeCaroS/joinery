<script setup>
// Empty state: title says what is missing ("No videos yet"), the default slot why and how to fill it,
// the "action" slot holds at most one primary Button (plus a quiet link if needed). Show it only once loading is over.
defineProps({ title: { type: String, required: true } });
</script>

<template>
  <div class="jn-empty">
    <p class="jn-empty__title">{{ title }}</p>
    <p v-if="$slots.default" class="jn-empty__text"><slot /></p>
    <div v-if="$slots.action" class="jn-empty__actions"><slot name="action" /></div>
  </div>
</template>
