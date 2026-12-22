import { describe, expect, test } from "vitest";
import { safeHref } from "../packages/core/behaviors/url.js";
import { checkFiles } from "../packages/core/behaviors/upload.js";

describe("safeHref", () => {
  test.each(["/found", "?page=2", "#top", "found", "https://example.com/a", "http://example.com", "mailto:a@example.com", "tel:+49301234"])(
    "keeps %s", href => expect(safeHref(href)).toBe(href));
  test.each(["javascript:alert(1)", "JavaScript:alert(1)", " javascript:alert(1)", "java\tscript:alert(1)", "java\nscript:x",
    "\u0001javascript:x", "data:text/html,<script>alert(1)</script>", "vbscript:msgbox(1)", "file:///etc/passwd"])(
    "drops %j", href => expect(safeHref(href)).toBeUndefined());
  // Stricter than browsers, which would read this as a relative link: documented in the Security foundation.
  test("drops a relative link with a space before its first colon", () => expect(safeHref("my page: draft")).toBeUndefined());
  test("leaves undefined alone", () => expect(safeHref(undefined)).toBeUndefined());
});

describe("checkFiles", () => {
  const file = (name, type, size) => ({ name, type, size });
  test("sorts by extension, MIME type and wildcard, size and emptiness", () => {
    const files = [file("clip.mp4", "video/mp4", 10), file("talk.MOV", "video/quicktime", 10), file("evil.svg", "image/svg+xml", 10),
      file("big.mp4", "video/mp4", 5000), file("empty.mp4", "video/mp4", 0)];
    const { accepted, rejected } = checkFiles(files, { accept: "video/*, .mov", maxSize: 1000 });
    expect(accepted.map(f => f.name)).toEqual(["clip.mp4", "talk.MOV"]);
    expect(rejected.map(r => [r.file.name, r.reason])).toEqual([["evil.svg", "type"], ["big.mp4", "size"], ["empty.mp4", "empty"]]);
  });
  test("a photo without a type, as an iPhone's HEIC on Windows or Linux, is judged by its ending", () => {
    const { accepted, rejected } = checkFiles([file("IMG_0042.HEIC", "", 10), file("notes.txt", "", 10)], { accept: "image/*" });
    expect(accepted.map(f => f.name)).toEqual(["IMG_0042.HEIC"]);
    expect(rejected.map(r => r.file.name)).toEqual(["notes.txt"]);
  });
  test("no accept means any type", () => {
    expect(checkFiles([file("a.txt", "text/plain", 1)]).accepted).toHaveLength(1);
  });
});
