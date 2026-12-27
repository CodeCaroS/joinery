<script setup>
// File upload: a drop zone that is also the file button, and one row per file.
// files: [{ id, name, size?, state: "uploading" | "processing" | "done" | "failed", progress?, detail?, error? }].
// Emits "add" with the chosen or dropped File objects; sending them is the app's job (uploadFile() in
// @codecaros/joinery-core/behaviors/upload.js). "retry" and "remove" carry a file id. texts overrides the words.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { formatBytes, keepUploadFocus, uploadSummary } from "@codecaros/joinery-core/behaviors/upload.js";
import Button from "./Button.vue";
import ProgressLine from "./ProgressLine.vue";
import StatusTag from "./StatusTag.vue";
const TEXTS = { uploading: "Uploading", processing: "Processing", done: "Uploaded", failed: "Failed", retry: "Retry", remove: "Remove", list: "Files", summary: "{done} of {total} uploaded", failedSummary: "{failed} failed" };
const TAG = { uploading: "running", processing: "running", done: "ok", failed: "failed" };
const props = defineProps({
  label: { type: String, required: true }, hint: String, accept: String,
  multiple: { type: Boolean, default: true }, files: { type: Array, default: () => [] }, texts: Object,
  removable: Boolean,
});
const emit = defineEmits(["add", "retry", "remove"]);
const t = computed(() => ({ ...TEXTS, ...props.texts }));
const dragging = ref(false);
function over(event) { if (event.dataTransfer?.types?.includes("Files")) { event.preventDefault(); dragging.value = true; } }
function leave(event) { if (!event.currentTarget.contains(event.relatedTarget)) dragging.value = false; }
function drop(event) {
  event.preventDefault(); dragging.value = false;
  const list = [...(event.dataTransfer?.files ?? [])];
  if (list.length) emit("add", props.multiple ? list : list.slice(0, 1));
}
function change(event) { const list = [...event.target.files]; event.target.value = ""; if (list.length) emit("add", list); }
const meta = file => [formatBytes(file.size), file.detail].filter(Boolean).join(" · ");
const el = ref(null);
let stop;
onMounted(() => { stop = keepUploadFocus(el.value); });
onBeforeUnmount(() => stop?.());
</script>

<template>
  <div ref="el" class="jn-upload">
    <label class="jn-upload__zone" :data-dragging="dragging ? '' : undefined"
      @dragenter="over" @dragover="over" @dragleave="leave" @drop="drop">
      <input class="jn-upload__input" type="file" :accept="accept" :multiple="multiple" @change="change" />
      <span class="jn-upload__label">{{ label }}</span>{{ " " }}
      <span v-if="hint" class="jn-upload__hint">{{ hint }}</span>
    </label>
    <ul v-if="files.length" class="jn-upload__list" :aria-label="t.list">
      <li v-for="file in files" :key="file.id" class="jn-upload__file" :data-state="file.state" :data-id="file.id">
        <span class="jn-upload__name">{{ file.name }}</span>
        <StatusTag :state="TAG[file.state] ?? 'neutral'">{{ t[file.state] ?? file.state }}</StatusTag>
        <span class="jn-upload__meta">{{ meta(file) }}</span>
        <ProgressLine v-if="file.state === 'uploading'" :label="file.name" :value="file.progress" />
        <p v-if="file.state === 'failed' && file.error" class="jn-upload__error" :id="`jn-upload-error-${file.id}`">{{ file.error }}</p>
        <div v-if="file.state === 'failed' || removable" class="jn-upload__actions">
          <Button v-if="file.state === 'failed'" variant="quiet" :aria-label="`${t.retry} ${file.name}`" :aria-describedby="file.error ? `jn-upload-error-${file.id}` : undefined" @click="emit('retry', file.id)">{{ t.retry }}</Button>
          <Button v-if="removable" variant="quiet" :aria-label="`${t.remove} ${file.name}`" @click="emit('remove', file.id)">{{ t.remove }}</Button>
        </div>
      </li>
    </ul>
    <p class="jn-sr" role="status">{{ uploadSummary(files, t) }}</p>
  </div>
</template>
