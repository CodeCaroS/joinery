<script setup>
// Code block: the code with its label and a copy button in a bar on top, as one box. The code is shown
// as text, line by line, highlighted when language is known, and scrolls inside the box (wrap: wraps
// instead). lineNumbers shows numbers that are not copied. Emits "copy" with the code after a successful
// copy. copyLabel defaults to "Copy " + label; texts overrides the copy status { copied, failed }.
import { computed } from "vue";
import { highlightLines } from "@codecaros/joinery-core/behaviors/highlight.js";
import CopyButton from "./CopyButton.vue";
const props = defineProps({ code: { type: String, required: true }, label: { type: String, required: true }, language: String,
  lineNumbers: { type: Boolean, default: false }, copyLabel: String, texts: Object, wrap: { type: Boolean, default: false } });
const emit = defineEmits(["copy"]);
const lines = computed(() => highlightLines(props.code, props.language));
</script>

<template>
  <div :class="['jn-code', wrap && 'jn-code--wrap', lineNumbers && 'jn-code--numbered']">
    <div class="jn-code__bar">
      <p class="jn-code__label">{{ label }}</p>
      <CopyButton :value="code" size="small" :texts="texts" @copy="emit('copy', $event)">{{ copyLabel ?? `Copy ${label}` }}</CopyButton>
    </div>
    <pre class="jn-code__body" tabindex="0" role="region" :aria-label="label"><code v-bind="language ? { class: `language-${language}` } : {}"><template v-for="(line, i) in lines" :key="i">{{ i ? "\n" : "" }}<span class="jn-code__line"><template v-for="(t, j) in line" :key="j"><span v-if="t.t" :class="`jn-code__${t.t}`">{{ t.s }}</span><template v-else>{{ t.s }}</template></template></span></template></code></pre>
  </div>
</template>
