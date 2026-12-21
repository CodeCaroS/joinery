<script setup>
// Undo toast: the action has already happened; this says what and offers to take it back for a few seconds.
// The region is always rendered (a live region must exist before it speaks); the box shows while open.
// undo when Undo is pressed, expire when the window ends. The timer stops while hovered or focused.
import { ref, watch, onBeforeUnmount } from "vue";
import { createCountdown, UNDO_DURATION } from "@codecaros/joinery-core/behaviors/countdown.js";

const props = defineProps({
  open: { type: Boolean, default: false },
  message: { type: String, required: true },
  undoLabel: { type: String, default: "Undo" },
  duration: { type: Number, default: UNDO_DURATION },
});
const emit = defineEmits(["undo", "expire"]);
const box = ref(null);
let countdown = null;
const stop = () => { countdown?.stop(); countdown = null; };
watch([() => props.open, () => props.duration, box], () => {
  stop();
  if (props.open && box.value) countdown = createCountdown(box.value, props.duration, () => emit("expire"));
}, { flush: "post" });
onBeforeUnmount(stop);
const undo = () => { countdown?.returnFocus(); stop(); emit("undo"); };
</script>

<template>
  <div class="jn-toast" role="status" :data-duration="duration">
    <div v-if="open" ref="box" class="jn-toast__box">
      <p class="jn-toast__message">{{ message }}</p>
      <button type="button" class="jn-toast__undo" @click="undo">{{ undoLabel }}</button>
    </div>
  </div>
</template>
