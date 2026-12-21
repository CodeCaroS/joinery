<script setup>
// Avatar group: the first max people as avatars, then "+n" for the rest, read as moreText ("{n} more").
// label names the group. people: [{ name, src }].
import { computed } from "vue";
import { moreText as fillMore } from "@codecaros/joinery-core/behaviors/avatar.js";
import Avatar from "./Avatar.vue";
const props = defineProps({
  label: { type: String, required: true },
  people: { type: Array, required: true },
  max: { type: Number, default: 3 },
  size: { type: String, default: "m" },
  moreText: { type: String, default: "{n} more" },
});
const shown = computed(() => props.people.slice(0, props.max));
const hidden = computed(() => props.people.length - shown.value.length);
</script>

<template>
  <div v-if="people?.length" class="jn-avatars" role="group" :aria-label="label">
    <Avatar v-for="(p, i) in shown" :key="i" :name="p.name" :src="p.src" :size="size" />
    <span v-if="hidden > 0" :class="['jn-avatar', 'jn-avatars__more', size !== 'm' && `jn-avatar--${size}`]" role="img"
      :aria-label="fillMore(moreText, hidden)"><span aria-hidden="true">+{{ hidden }}</span></span>
  </div>
</template>
