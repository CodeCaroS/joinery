<script setup>
// ChatComposer: the field to write a message and its send button. id is the field's id; label names it for
// screen readers. With a keyboard Enter sends and Shift+Enter adds a line (on touch screens Enter adds a line); @send(text) gets the trimmed text, then the field
// empties and keeps the focus. Empty messages are not sent. sendLabel names the button. hint and touchHint say how it
// sends (the field's description); CSS keeps the one that fits the pointer.
import { ref } from "vue";
import { messageToSend, sendsOnKey } from "@codecaros/joinery-core/behaviors/composer.js";
import { ICON, IconText } from "./icon-text.js";
defineProps({ id: { type: String, required: true }, label: { type: String, required: true }, sendLabel: { type: String, default: "Send" }, iconStart: ICON, iconEnd: ICON, name: { type: String, default: "message" },
  hint: { type: String, default: "Enter sends, Shift+Enter adds a line" }, touchHint: { type: String, default: "Enter adds a line, the button sends" } });
const emit = defineEmits(["send"]);
const field = ref(null);
const send = () => {
  const text = messageToSend(field.value.value);
  if (text === null) return;
  emit("send", text);
  field.value.value = "";
  field.value.focus();
};
const onKeydown = event => { if (sendsOnKey(event)) { event.preventDefault(); send(); } };
</script>

<template>
  <form method="post" class="jn-composer" @submit.prevent="send">
    <label class="jn-sr" :for="id">{{ label }}</label>
    <span class="jn-sr" :id="`${id}-hint`"><span class="jn-composer__keys">{{ hint }}</span><span class="jn-composer__touch">{{ touchHint }}</span></span>
    <textarea ref="field" class="jn-composer__input" :id="id" :name="name" rows="1" :aria-describedby="`${id}-hint`" @keydown="onKeydown"></textarea>
    <button type="submit" class="jn-button jn-button--primary jn-composer__send"><span class="jn-button__label"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart, iconEnd: $slots.iconEnd ?? iconEnd }">{{ sendLabel }}</IconText></span></button>
  </form>
</template>
