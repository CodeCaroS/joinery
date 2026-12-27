import { useEffect, useRef, useState } from "react";
import { formatBytes, keepUploadFocus, uploadSummary } from "@codecaros/joinery-core/behaviors/upload.js";
import { Button } from "./Button.jsx";
import { ProgressLine } from "./ProgressLine.jsx";
import { StatusTag } from "./StatusTag.jsx";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

export const UPLOAD_TEXTS = { uploading: "Uploading", processing: "Processing", done: "Uploaded", failed: "Failed", retry: "Retry", remove: "Remove", list: "Files", summary: "{done} of {total} uploaded", failedSummary: "{failed} failed" };
const TAG = { uploading: "running", processing: "running", done: "ok", failed: "failed" };

/**
 * File upload: a drop zone that is also the file button, and one row per file.
 * files: [{ id, name, size?, state: "uploading" | "processing" | "done" | "failed", progress?, detail?, error? }].
 * onAdd gets the chosen or dropped File objects; sending them is the app's job (uploadFile() in
 * @codecaros/joinery-core/behaviors/upload.js). onRetry and onRemove get a file id; removable shows a Remove button per file.
 * texts overrides the words.
 */
export function FileUpload({ label, hint, accept, multiple = true, files = [], texts, removable = false, onAdd, onRetry, onRemove,
  className, ...rest }) {
  const t = { ...UPLOAD_TEXTS, ...texts };
  const [dragging, setDragging] = useState(false);
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  useEffect(() => keepUploadFocus(ref.current), []);
  const over = event => { if (event.dataTransfer?.types?.includes("Files")) { event.preventDefault(); setDragging(true); } };
  return (
    <div {...rest} ref={refs} className={cx("jn-upload", className)}>
      <label className="jn-upload__zone" data-dragging={dragging ? "" : undefined}
        onDragEnter={over} onDragOver={over}
        onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
        onDrop={event => { event.preventDefault(); setDragging(false); const list = [...(event.dataTransfer?.files ?? [])]; if (list.length) onAdd?.(multiple ? list : list.slice(0, 1)); }}>
        <input className="jn-upload__input" type="file" accept={accept} multiple={multiple}
          onChange={event => { const list = [...event.target.files]; event.target.value = ""; if (list.length) onAdd?.(list); }} />
        <span className="jn-upload__label">{label}</span>{" "}
        {hint && <span className="jn-upload__hint">{hint}</span>}
      </label>
      {files.length > 0 && (
        <ul className="jn-upload__list" aria-label={t.list}>
          {files.map(file => (
            <li key={file.id} className="jn-upload__file" data-state={file.state} data-id={file.id}>
              <span className="jn-upload__name">{file.name}</span>
              <StatusTag state={TAG[file.state] ?? "neutral"}>{t[file.state] ?? file.state}</StatusTag>
              <span className="jn-upload__meta">{[formatBytes(file.size), file.detail].filter(Boolean).join(" · ")}</span>
              {file.state === "uploading" && <ProgressLine label={file.name} value={file.progress} />}
              {file.state === "failed" && file.error && <p className="jn-upload__error" id={`jn-upload-error-${file.id}`}>{file.error}</p>}
              {(file.state === "failed" || removable) && (
                <div className="jn-upload__actions">
                  {file.state === "failed" && <Button variant="quiet" aria-label={`${t.retry} ${file.name}`} aria-describedby={file.error ? `jn-upload-error-${file.id}` : undefined} onClick={() => onRetry?.(file.id)}>{t.retry}</Button>}
                  {removable && <Button variant="quiet" aria-label={`${t.remove} ${file.name}`} onClick={() => onRemove?.(file.id)}>{t.remove}</Button>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="jn-sr" role="status">{uploadSummary(files, t)}</p>
    </div>
  );
}
