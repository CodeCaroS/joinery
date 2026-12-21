<script setup>
// Avatar: a person's picture, or their initials when there is none or it fails to load. name is read as the
// avatar's name (role=img); the picture has empty alt. decorative hides it when the name is right beside it.
// size "m" (44px) or "s" (24px).
import { onMounted, ref, watch } from "vue";
import { initials, imageFailed } from "@codecaros/joinery-core/behaviors/avatar.js";
const props = defineProps({
  name: { type: String, required: true },
  src: { type: String, default: undefined },
  size: { type: String, default: "m" },
  decorative: Boolean,
});
const failed = ref(false);
const img = ref(null);
watch(() => props.src, () => { failed.value = false; });
onMounted(() => { if (imageFailed(img.value)) failed.value = true; });
</script>

<template>
  <span :class="['jn-avatar', size !== 'm' && `jn-avatar--${size}`]" :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : name" :aria-hidden="decorative ? 'true' : undefined">
    <span class="jn-avatar__initials" aria-hidden="true">{{ initials(name) }}</span>
    <img v-if="src && !failed" ref="img" class="jn-avatar__img" :src="src" alt="" loading="lazy" decoding="async" @error="failed = true" />
  </span>
</template>
