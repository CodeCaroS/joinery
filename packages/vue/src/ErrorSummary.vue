<script setup>
// Error summary: after a failed submit, every problem of the form as a link to its field, at the top of
// main above the h1. errors: [{ field, text }], field is the input's id, text the same words as the
// message at the field. It takes focus when it appears, also for a single error, and again whenever
// attempt changes (count failed submits in it). Renders nothing without errors. id is required: it names the summary by its heading.
import { computed, ref, watch, onBeforeUnmount } from "vue";
import { createErrorSummary, fieldHref } from "@codecaros/joinery-core/behaviors/error-summary.js";
const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, default: "There is a problem" },
  errors: { type: Array, default: () => [] },
  attempt: { type: Number, default: 0 },
});
const root = ref(null);
const shown = computed(() => props.errors.length > 0);
let summary = null;
const stop = () => { summary?.destroy(); summary = null; };
watch([root, () => props.attempt], ([el]) => { stop(); if (el) summary = createErrorSummary(el); }, { flush: "post" });
onBeforeUnmount(stop);
</script>

<template>
  <div v-if="shown" ref="root" :id="id" class="jn-error-summary" role="group" :aria-labelledby="`${id}-title`" tabindex="-1">
    <div class="jn-error-summary__body" role="alert">
    <h2 class="jn-error-summary__title" :id="`${id}-title`"><span class="jn-error-summary__icon" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><rect x="7" y="3" width="2" height="6.5" rx="1"></rect><circle cx="8" cy="11.75" r="1.25"></circle></svg></span>{{ title }}</h2>
    <ul class="jn-error-summary__list">
      <li v-for="(error, i) in errors" :key="`${i}-${error.field}`"><a class="jn-error-summary__link" :href="fieldHref(error.field)">{{ error.text }}</a></li>
    </ul>
    </div>
  </div>
</template>
