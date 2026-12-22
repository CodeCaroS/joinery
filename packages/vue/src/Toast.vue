<script setup>
// Toast: a short confirmation that needs no answer ("Copied", "Saved"). Like UndoToast without Undo:
// the live region is always rendered, the box shows while open, and "expire" is emitted when the time is up.
// The time stops while the pointer rests on it. duration 0 has no time limit: the box
// stays, with a button (dismissLabel) that emits expire. Never for errors or anything the user must act on.
import { ref, watch, onBeforeUnmount } from "vue";
import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
const props = defineProps({
  open: { type: Boolean, default: false },
  message: { type: String, required: true },
  duration: { type: Number, default: 4000 },
  dismissLabel: { type: String, default: "Dismiss" },
});
const emit = defineEmits(["expire"]);
const box = ref(null);
let countdown = null;
const stop = () => { countdown?.stop(); countdown = null; };
watch([() => props.open, () => props.duration, box], () => {
  stop();
  if (props.open && box.value) countdown = createCountdown(box.value, props.duration, () => emit("expire"));
}, { flush: "post" });
onBeforeUnmount(stop);
const dismiss = () => { countdown?.returnFocus(); emit("expire"); };
</script>

<template>
  <div class="jn-toast jn-toast--plain" role="status" :data-duration="duration">
    <div v-if="open" ref="box" class="jn-toast__box"><p class="jn-toast__message">{{ message }}</p><button v-if="duration === 0" type="button" class="jn-toast__dismiss" @click="dismiss">{{ dismissLabel }}</button></div>
  </div>
</template>
