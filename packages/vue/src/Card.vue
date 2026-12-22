<script setup>
// Card: one item of a collection. title links to href; the link covers the card, the actions slot and
// the default slot stay usable above it. image: { src, alt? } (alt "" by default: the title names it);
// price is shown large; comparePrice is crossed out beside it, with compareLabel read before it.
// Without a picture the card shows emptyText. duration is shown on the picture. ratio: landscape | portrait | square.
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, href: String,
  image: Object, duration: String, durationLabel: { type: String, default: "Duration" }, meta: String,
  price: String, comparePrice: String, compareLabel: { type: String, default: "Before" },
  level: { type: Number, default: 3 }, ratio: { type: String, default: "landscape" }, emptyText: { type: String, default: "No preview" } });
</script>

<template>
  <article :class="['jn-card', ratio !== 'landscape' && `jn-card--${ratio}`]" :aria-labelledby="`${id}-title`">
    <div class="jn-card__media">
      <img v-if="image" class="jn-card__image" :src="image.src" :alt="image.alt ?? ''" loading="lazy" decoding="async" />
      <span v-else class="jn-card__empty">{{ emptyText }}</span>
      <span v-if="duration" class="jn-card__duration"><span class="jn-sr">{{ `${durationLabel} ` }}</span>{{ duration }}</span>
    </div>
    <component :is="`h${level}`" class="jn-card__title" :id="`${id}-title`"><a v-if="href" class="jn-card__link" :href="safeHref(href)">{{ title }}</a><template v-else>{{ title }}</template></component>
    <p v-if="meta" class="jn-card__meta">{{ meta }}</p>
    <p v-if="price" class="jn-card__price"><strong class="jn-card__amount">{{ price }}</strong><s v-if="comparePrice" class="jn-card__compare"><span class="jn-sr">{{ `${compareLabel} ` }}</span>{{ comparePrice }}</s></p>
    <div v-if="$slots.default" class="jn-card__body"><slot /></div>
    <div v-if="$slots.actions" class="jn-card__actions"><slot name="actions" /></div>
  </article>
</template>
