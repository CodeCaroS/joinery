<script setup>
// Tooltip around one trigger (a button or link): a short label, shown on hover after a delay and at once on
// keyboard focus. shortcut (written with Mod) is shown in the bubble and set as aria-keyshortcuts.
// Never the only place for something the user needs: touch screens have no hover.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { createTooltip } from "@codecaros/joinery-core/behaviors/tooltip.js";
import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
const props = defineProps({ id: { type: String, required: true }, text: { type: String, required: true }, shortcut: String,
  apple: { type: Boolean, default: undefined }, delay: Number, skip: Number });
const el = ref(null);
const mac = computed(() => props.apple ?? isApple());
let tip;
onMounted(() => { tip = createTooltip(el.value, { delay: props.delay, skip: props.skip }); });
onBeforeUnmount(() => tip?.destroy());
</script>

<template>
  <span ref="el" class="jn-tooltip" :data-delay="delay" :data-skip="skip"><slot /><span class="jn-tooltip__bubble" :id="id" role="tooltip"
    :data-keyshortcuts="shortcut ? ariaKeyShortcuts(shortcut, { apple: mac }) : undefined">{{ text }}<kbd v-if="shortcut" class="jn-kbd" aria-hidden="true">{{ formatShortcut(shortcut, { apple: mac }) }}</kbd></span></span>
</template>
