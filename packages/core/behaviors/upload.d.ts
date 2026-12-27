/** The words of the status line: "2 of 3 uploaded, 1 failed: clip.mov (File too large)". */
export function uploadSummary(files?: readonly { name: string; state?: string; error?: string }[], texts?: Record<string, string>): string;
/** 12400000 becomes "12.4 MB". */
export function formatBytes(bytes: number): string;
/** Sends one file and reports 0 to 100. Resolves when the server answers 2xx, rejects otherwise. */
export function uploadFile(url: string, file: File, options?: {
  method?: string; field?: string; headers?: Record<string, string>; onProgress?: (percent: number) => void; signal?: AbortSignal;
}): Promise<XMLHttpRequest>;
/** A local preview URL; call revoke() when the preview is gone. */
export function preview(file: Blob): { url: string; revoke: () => void };
/** Stops the browser from opening a file dropped next to the drop zone. Returns a function that ends it. */
export function catchStrayDrops(target?: EventTarget): () => void;
/** Moves the focus on when Retry or Remove takes its own button away. Returns a function that ends it. */
export function keepUploadFocus(root: Element): () => void;
/** Sorts chosen files before sending them. For the person, not for security: the server checks again. */
export function checkFiles(files: Iterable<File>, options?: { accept?: string; maxSize?: number }): {
  accepted: File[]; rejected: { file: File; reason: "type" | "size" | "empty" }[];
};
