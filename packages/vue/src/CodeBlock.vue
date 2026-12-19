<script setup>
// Code block: the code with its label and a copy button in a bar on top, as one box. The code is shown
// as text and scrolls inside the box (wrap: wraps instead). Emits "copy" with the code after a
// successful copy. copyLabel defaults to "Copy " + label; texts overrides the copy status { copied, failed }.
import CopyButton from "./CopyButton.vue";
defineProps({ code: { type: String, required: true }, label: { type: String, required: true }, language: String,
  copyLabel: String, texts: Object, wrap: { type: Boolean, default: false } });
const emit = defineEmits(["copy"]);
</script>

<template>
  <div :class="['jn-code', wrap && 'jn-code--wrap']">
    <div class="jn-code__bar">
      <p class="jn-code__label">{{ label }}</p>
      <CopyButton :value="code" size="small" :texts="texts" @copy="emit('copy', $event)">{{ copyLabel ?? `Copy ${label}` }}</CopyButton>
    </div>
    <pre class="jn-code__body" tabindex="0" :aria-label="label"><code v-bind="language ? { class: `language-${language}` } : {}">{{ code }}</code></pre>
  </div>
</template>
