<script setup>
// Status message: a line that is announced when its text changes. tone: "info" | "ok" | "error".
// ok and info use role="status" (polite), error role="alert". Render it from the start, empty, and
// change only the text, so screen readers hear each new message once.
const props = defineProps({ tone: { type: String, default: "info" } });
const ICONS = { ok: "check", error: "alert" };
</script>

<template>
  <p :class="['jn-message', `jn-message--${tone}`]" :role="tone === 'error' ? 'alert' : 'status'">
    <span v-if="$slots.default && ICONS[tone]" :class="['jn-message__icon', 'jn-glyph', `jn-glyph--${ICONS[tone]}`]" aria-hidden="true"></span>
    <span v-if="$slots.default" class="jn-message__text"><slot /></span>
  </p>
</template>
