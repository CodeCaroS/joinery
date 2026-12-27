<script>
  // File upload: a drop zone that is also the file button, and one row per file.
  // files: [{ id, name, size?, state: "uploading" | "processing" | "done" | "failed", progress?, detail?, error? }].
  // onadd gets the chosen or dropped File objects; sending them is the app's job (uploadFile() in
  // @codecaros/joinery-core/behaviors/upload.js). onretry and onremove get a file id; removable shows a Remove button per file.
  // texts overrides the words.
  import { formatBytes, keepUploadFocus, uploadSummary } from "@codecaros/joinery-core/behaviors/upload.js";
  import Button from "./Button.svelte";
  import ProgressLine from "./ProgressLine.svelte";
  import StatusTag from "./StatusTag.svelte";
  const TEXTS = { uploading: "Uploading", processing: "Processing", done: "Uploaded", failed: "Failed", retry: "Retry", remove: "Remove", list: "Files", summary: "{done} of {total} uploaded", failedSummary: "{failed} failed" };
  const TAG = { uploading: "running", processing: "running", done: "ok", failed: "failed" };
  let { label, hint, accept, multiple = true, files = [], texts, removable = false, onadd, onretry, onremove,
        class: className, ...rest } = $props();
  const t = $derived({ ...TEXTS, ...texts });
  let dragging = $state(false);
  function over(event) { if (event.dataTransfer?.types?.includes("Files")) { event.preventDefault(); dragging = true; } }
  function leave(event) { if (!event.currentTarget.contains(event.relatedTarget)) dragging = false; }
  function drop(event) {
    event.preventDefault(); dragging = false;
    const list = [...(event.dataTransfer?.files ?? [])];
    if (list.length) onadd?.(multiple ? list : list.slice(0, 1));
  }
  function change(event) { const list = [...event.target.files]; event.target.value = ""; if (list.length) onadd?.(list); }
  const meta = file => [formatBytes(file.size), file.detail].filter(Boolean).join(" · ");
  let el = $state();
  $effect(() => keepUploadFocus(el));
</script>

<div {...rest} bind:this={el} class={["jn-upload", className]}>
  <label class="jn-upload__zone" data-dragging={dragging ? "" : undefined}
    ondragenter={over} ondragover={over} ondragleave={leave} ondrop={drop}>
    <input class="jn-upload__input" type="file" {accept} {multiple} onchange={change} />
    <span class="jn-upload__label">{label}</span>
    {#if hint}<span class="jn-upload__hint">{hint}</span>{/if}
  </label>
  {#if files.length}
    <ul class="jn-upload__list" aria-label={t.list}>
      {#each files as file (file.id)}
        <li class="jn-upload__file" data-state={file.state} data-id={file.id}>
          <span class="jn-upload__name">{file.name}</span>
          <StatusTag state={TAG[file.state] ?? "neutral"}>{t[file.state] ?? file.state}</StatusTag>
          <span class="jn-upload__meta">{meta(file)}</span>
          {#if file.state === "uploading"}<ProgressLine label={file.name} value={file.progress} />{/if}
          {#if file.state === "failed" && file.error}<p class="jn-upload__error" id="jn-upload-error-{file.id}">{file.error}</p>{/if}
          {#if file.state === "failed" || removable}
            <div class="jn-upload__actions">
              {#if file.state === "failed"}<Button variant="quiet" aria-label="{t.retry} {file.name}" aria-describedby={file.error ? `jn-upload-error-${file.id}` : undefined} onclick={() => onretry?.(file.id)}>{t.retry}</Button>{/if}
              {#if removable}<Button variant="quiet" aria-label="{t.remove} {file.name}" onclick={() => onremove?.(file.id)}>{t.remove}</Button>{/if}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
  <p class="jn-sr" role="status">{uploadSummary(files, t)}</p>
</div>
