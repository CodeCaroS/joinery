<script setup>
// ChatComposer: the field to write a message and its send button. id is the field's id; label names it for
// screen readers. With a keyboard Enter sends and Shift+Enter adds a line (on touch screens Enter adds a line); @send(text) gets the trimmed text, then the field
// empties and keeps the focus. Empty messages are not sent. sendLabel names the button.
import { ref } from "vue";
import { messageToSend, sendsOnKey } from "@codecaros/joinery-core/behaviors/composer.js";
defineProps({ id: { type: String, required: true }, label: { type: String, required: true }, sendLabel: { type: String, default: "Send" }, name: { type: String, default: "message" } });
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
    <textarea ref="field" class="jn-composer__input" :id="id" :name="name" rows="1" @keydown="onKeydown"></textarea>
    <button type="submit" class="jn-button jn-button--primary jn-composer__send"><span class="jn-button__label">{{ sendLabel }}</span></button>
  </form>
</template>
