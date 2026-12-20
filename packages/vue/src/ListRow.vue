<script setup>
// List row (an <li>): state word, title (a link with href), source line, progress, error, hint, actions (default slot).
// state: "neutral" | "running" | "failed" | "ok". progress: 0 to 100, null while the amount is unknown, or left out.
import { computed } from "vue";
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import ProgressLine from "./ProgressLine.vue";
const props = defineProps({ state: { type: String, default: "neutral" }, stateLabel: { type: String, required: true }, title: { type: String, required: true },
  progressLabel: { type: String, default: "{title}: progress" },
  href: String, source: String, progress: { type: [Number, Boolean], default: false }, error: String, hint: String });
const bar = computed(() => props.progress !== false && props.progress !== undefined);
</script>

<template>
  <li class="jn-row">
    <span :class="['jn-status', `jn-status--${state}`, 'jn-row__state']">{{ stateLabel }}</span>
    <div class="jn-row__body">
      <p class="jn-row__title"><a v-if="href" class="jn-row__link" :href="safeHref(href)">{{ title }}</a><template v-else>{{ title }}</template></p>
      <p v-if="source" class="jn-row__source">{{ source }}</p>
      <ProgressLine v-if="bar" class="jn-row__progress" :label="progressLabel.split('{title}').join(title)" :value="typeof progress === 'number' ? progress : undefined" />
      <p v-if="error" class="jn-row__error">{{ error }}</p>
      <p v-if="hint" class="jn-row__hint">{{ hint }}</p>
    </div>
    <div v-if="$slots.default" class="jn-row__actions"><slot /></div>
  </li>
</template>
