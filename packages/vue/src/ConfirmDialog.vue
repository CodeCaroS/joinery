<script setup>
// Confirmation dialog. title asks the question and names the thing ("Delete notes.txt?"), the body says the
// consequence, and both buttons name an outcome ("Keep file", "Delete file"), never OK and Cancel.
// The safe answer comes first, so it is what showModal() focuses; nothing is pre-selected on the risky one.
// Emits "confirm" and "cancel" (also on Escape) once each; set open to false on both.
import Dialog from "./Dialog.vue";
import Button from "./Button.vue";
import { ICON } from "./icon-text.js";
defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, open: Boolean,
  confirmLabel: { type: String, required: true }, cancelLabel: { type: String, required: true }, iconStart: ICON, iconEnd: ICON });
const emit = defineEmits(["confirm", "cancel"]);
let decided = false;
function choose(name) { decided = true; emit(name); }
function closed() { if (!decided) emit("cancel"); decided = false; }
</script>

<template>
  <Dialog :id="id" :title="title" :open="open" :close-label="null" class="jn-confirm" @close="closed">
    <slot />
    <template #actions>
      <Button variant="secondary" @click="choose('cancel')">{{ cancelLabel }}</Button>
      <Button variant="danger" :icon-start="$slots.iconStart ?? iconStart" :icon-end="$slots.iconEnd ?? iconEnd" @click="choose('confirm')">{{ confirmLabel }}</Button>
    </template>
  </Dialog>
</template>
