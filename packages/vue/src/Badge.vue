<script setup>
// Badge: a count or a dot inside another element, e.g. <a>Inbox <Badge :count="3" label="unread" /></a>.
// The number shown is capped at max ("99+"); the full count and label are read as part of the element's
// name. Nothing is rendered at 0, unless dot asks for a dot (then label says what is new).
import { badgeShown, badgeSpoken } from "@codecaros/joinery-core/behaviors/badge.js";
defineProps({ count: { type: Number, default: 0 }, max: { type: Number, default: 99 }, label: String, dot: Boolean });
</script>

<template>
  <span v-if="count > 0" class="jn-badge"><span aria-hidden="true">{{ badgeShown(count, max) }}</span><span class="jn-sr">{{ badgeSpoken(count, label) }}</span></span>
  <span v-else-if="dot" class="jn-badge jn-badge--dot"><span class="jn-sr">{{ label }}</span></span>
</template>
