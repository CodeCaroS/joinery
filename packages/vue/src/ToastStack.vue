<script setup>
// Toast stack: several short confirmations at once. toasts is the app's list [{ id, message }], oldest
// first; the first max (3) show, the rest wait hidden and appear as earlier ones go. Each runs its own
// countdown (paused under the pointer or focus) and emits expire(id); the app then takes it out of the list.
// One live region announces each toast once, when it appears. duration 0 has no time limit: each
// toast stays, with a button (dismissLabel) that emits expire(id). Never for errors.
import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
const props = defineProps({
  toasts: { type: Array, default: () => [] },
  max: { type: Number, default: 3 },
  duration: { type: Number, default: 4000 },
  dismissLabel: { type: String, default: "Dismiss" },
});
const emit = defineEmits(["expire"]);
// v-countdown: runs while the box is shown, stops when it is hidden or removed.
const sync = (el, { value }) => {
  if (value.shown && !el._countdown) el._countdown = createCountdown(el, props.duration, () => emit("expire", value.id));
  if (!value.shown && el._countdown) { el._countdown.stop(); el._countdown = null; }
};
const vCountdown = { mounted: sync, updated: sync, beforeUnmount: el => el._countdown?.stop() };
const dismiss = (event, id) => { event.currentTarget.parentElement._countdown?.returnFocus(); emit("expire", id); };
</script>

<template>
  <div class="jn-toast jn-toast--plain jn-toasts" role="status" aria-atomic="false" aria-relevant="additions" :data-duration="duration" :data-max="max">
    <div v-for="(t, i) in toasts" :key="t.id" v-countdown="{ id: t.id, shown: i < max }" class="jn-toast__box" :data-id="t.id" :hidden="i >= max">
      <p class="jn-toast__message">{{ t.message }}</p>
      <button v-if="duration === 0" type="button" class="jn-toast__dismiss" :aria-label="`${dismissLabel}: ${t.message}`" @click="dismiss($event, t.id)">{{ dismissLabel }}</button>
    </div>
  </div>
</template>
