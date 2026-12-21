<script setup>
// Consent banner. Reject and Accept are the same kind of button, side by side: refusing is as easy as agreeing.
// Choose shows one unchecked box per purpose. decide gets the ids agreed to ([] for Reject all). It sits in
// the page, not over it, so the imprint and privacy policy stay reachable; nothing that tracks may load before.
import { computed, nextTick, ref, watch } from "vue";
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import Button from "./Button.vue";
import Checkbox from "./Checkbox.vue";

const props = defineProps({
  id: { type: String, required: true }, title: { type: String, required: true }, text: { type: String, required: true },
  purposes: { type: Array, default: () => [] }, privacyHref: String, texts: Object,
});
const emit = defineEmits(["decide"]);
const t = computed(() => ({ reject: "Reject all", accept: "Accept all", choose: "Choose", save: "Save choice", privacy: "Privacy policy", purposes: "Purposes", ...props.texts }));
const choosing = ref(false);
const chosen = ref([]);
const root = ref(null);
// Choose replaces itself with Save choice: focus goes to the first purpose, the same in every framework.
watch(choosing, on => { if (on) nextTick(() => root.value?.querySelector(".jn-check__input")?.focus()); });
const toggle = (pid, on) => { chosen.value = on ? [...chosen.value, pid] : chosen.value.filter(x => x !== pid); };
const all = () => props.purposes.map(p => p.id);
</script>

<template>
  <section ref="root" class="jn-consent" :aria-labelledby="`${id}-title`" :data-save-label="purposes.length ? t.save : undefined">
    <h2 class="jn-consent__title" :id="`${id}-title`">{{ title }}</h2>
    <p class="jn-consent__text">{{ text }}<template v-if="privacyHref">{{ " " }}<a class="jn-consent__link" :href="safeHref(privacyHref)">{{ t.privacy }}</a></template></p>
    <ul v-if="purposes.length" class="jn-consent__purposes" :aria-label="t.purposes" :hidden="!choosing">
      <li v-for="p in purposes" :key="p.id">
        <Checkbox :id="`${id}-${p.id}`" :label="p.label" :hint="p.hint" :model-value="chosen.includes(p.id)" @update:model-value="on => toggle(p.id, on)" />
      </li>
    </ul>
    <div class="jn-consent__actions">
      <Button variant="secondary" @click="emit('decide', [])">{{ t.reject }}</Button>
      <Button variant="secondary" @click="emit('decide', all())">{{ t.accept }}</Button>
      <template v-if="purposes.length">
        <Button v-if="choosing" variant="quiet" @click="emit('decide', all().filter(x => chosen.includes(x)))">{{ t.save }}</Button>
        <Button v-else variant="quiet" @click="choosing = true">{{ t.choose }}</Button>
      </template>
    </div>
  </section>
</template>
