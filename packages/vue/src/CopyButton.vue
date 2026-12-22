<script setup>
// Copy button: puts value on the clipboard and says so beside the button, shown and announced. If the
// browser refuses, it says how to copy by hand. Emits "copy" with the value after a successful copy.
// texts overrides { label, copied, failed }; the default slot, if given, is the label.
import { computed, onBeforeUnmount, ref } from "vue";
import { copyText, COPY_TEXTS, COPIED_MS } from "@codecaros/joinery-core/behaviors/copy.js";
import { ICON, IconText } from "./icon-text.js";
const props = defineProps({ value: { type: String, required: true }, texts: Object,
  variant: { type: String, default: "secondary" }, size: { type: String, default: "medium" }, iconStart: ICON, iconEnd: ICON });
const emit = defineEmits(["copy"]);
const t = computed(() => ({ ...COPY_TEXTS, ...props.texts }));
const message = ref("");
let timer = null;
onBeforeUnmount(() => clearTimeout(timer));
async function copy() {
  clearTimeout(timer);
  const ok = await copyText(props.value);
  message.value = ok ? t.value.copied : t.value.failed;
  if (ok) { timer = setTimeout(() => { message.value = ""; }, COPIED_MS); emit("copy", props.value); }
}
</script>

<template>
  <span class="jn-copy" :data-copied="texts?.copied" :data-failed="texts?.failed">
    <button type="button" :class="['jn-button', `jn-button--${variant}`, size === 'small' && 'jn-button--small', 'jn-copy__button']"
      :data-value="value" @click="copy"><span class="jn-button__label"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart, iconEnd: $slots.iconEnd ?? iconEnd }"><slot>{{ t.label }}</slot></IconText></span></button>
    <span class="jn-copy__status" role="status">{{ message }}</span>
  </span>
</template>
