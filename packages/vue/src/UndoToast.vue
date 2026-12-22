<script setup>
// Undo toast: the action has already happened; this says what and offers to take it back for a few seconds.
// The region is always rendered (a live region must exist before it speaks); the box shows while open.
// undo when Undo is pressed, expire when the window ends. The timer stops while hovered or focused.
// Ctrl+Z or Command+Z undoes from anywhere while it is open (undoHint says so to screen readers). duration 0 has
// no time limit: the box stays, with a button (dismissLabel) that emits expire.
import { ref, watch, onBeforeUnmount } from "vue";
import { createCountdown, onUndoKey, UNDO_DURATION, UNDO_KEYS } from "@codecaros/joinery-core/behaviors/countdown.js";

const props = defineProps({
  open: { type: Boolean, default: false },
  message: { type: String, required: true },
  undoLabel: { type: String, default: "Undo" },
  undoHint: { type: String, default: "Control Z or Command Z undoes it." },
  dismissLabel: { type: String, default: "Dismiss" },
  duration: { type: Number, default: UNDO_DURATION },
});
const emit = defineEmits(["undo", "expire"]);
const box = ref(null);
let countdown = null, offKey = null;
const stop = () => { countdown?.stop(); countdown = null; offKey?.(); offKey = null; };
watch([() => props.open, () => props.duration, box], () => {
  stop();
  if (!props.open || !box.value) return;
  countdown = createCountdown(box.value, props.duration, () => emit("expire"));
  offKey = onUndoKey(box.value, () => close("undo"));
}, { flush: "post" });
onBeforeUnmount(stop);
const close = event => { countdown?.returnFocus(); stop(); emit(event); };
</script>

<template>
  <div class="jn-toast" role="status" :data-duration="duration">
    <div v-if="open" ref="box" class="jn-toast__box">
      <p class="jn-toast__message">{{ message }}<span class="jn-sr">{{ " " + undoHint }}</span></p>
      <button type="button" class="jn-toast__undo" :aria-keyshortcuts="UNDO_KEYS" @click="close('undo')">{{ undoLabel }}</button>
      <button v-if="duration === 0" type="button" class="jn-toast__dismiss" @click="close('expire')">{{ dismissLabel }}</button>
    </div>
  </div>
</template>
