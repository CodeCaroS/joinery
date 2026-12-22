<script setup>
// Hold-to-confirm for destructive actions. Emits "confirm" once the button was held for `duration` ms. A shorter
// press, or the plain click of a screen reader, voice or switch control, asks instead: the label then starts
// with confirmLabel and a second press confirms. Screen readers hear the question and, after it,
// confirmedLabel with the action.
import { onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import { createAnnouncer } from "@codecaros/joinery-core/behaviors/announce.js";
import { createHold, HOLD_KEYS, holdSpeech, pointerOutside } from "@codecaros/joinery-core/behaviors/hold.js";
import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";
import { ICON, IconText } from "./icon-text.js";

const props = defineProps({
  duration: { type: Number, default: 1200 },
  hint: { type: String, default: "Press and hold to confirm, or press twice." },
  confirmLabel: { type: String, default: "Confirm:" },
  confirmedLabel: { type: String, default: "Confirmed:" },
  iconStart: ICON,
  iconEnd: ICON,
});
const emit = defineEmits(["confirm"]);
const state = ref("idle");
const el = ref(null);
let announce = null;
onMounted(() => { announce = createAnnouncer(el.value); });
const hold = createHold({ duration: props.duration, onChange: s => { state.value = s; if (el.value) announce?.(holdSpeech(el.value, s, props.confirmedLabel)); }, onConfirm: () => emit("confirm") });
onBeforeUnmount(() => hold.destroy());
watchEffect(() => setVar(el.value, "--jn-hold-duration", `${props.duration}ms`), { flush: "post" });

function move(event) { if (pointerOutside(event.currentTarget, event)) hold.cancel(); }
function click(event) { event.currentTarget.focus(); hold.press(); }
function keydown(event) {
  if (HOLD_KEYS.includes(event.key)) { event.preventDefault(); if (!event.repeat) hold.start({ key: true }); }
  if (event.key === "Escape" && hold.leave()) event.preventDefault();
}
function keyup(event) { if (HOLD_KEYS.includes(event.key)) { event.preventDefault(); hold.keyUp(); } }
</script>

<template>
  <button
    ref="el"
    type="button"
    class="jn-button jn-button--danger jn-hold"
    :data-state="state"
    :data-duration="duration"
    @pointerdown="hold.start()"
    @pointermove="move"
    @pointerup="hold.cancel()"
    @click="click"
    @pointercancel="hold.cancel()"
    @pointerleave="hold.cancel()"
    @keydown="keydown"
    @keyup="keyup"
    @blur="hold.leave()"
    @contextmenu.prevent
  ><span class="jn-hold__fill" aria-hidden="true"></span><span class="jn-button__label"><span class="jn-hold__ask">{{ confirmLabel }}{{ " " }}</span><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart, iconEnd: $slots.iconEnd ?? iconEnd }"><slot /></IconText></span><span class="jn-sr">{{ hint }}</span></button>
</template>
