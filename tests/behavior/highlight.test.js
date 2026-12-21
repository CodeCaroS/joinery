// highlightMatches (#25): search matches painted with the CSS Custom Highlight API, without new elements.
import { afterEach, expect, test } from "vitest";
import "@codecaros/joinery-core/joinery.css";
import { highlightMatches } from "@codecaros/joinery-core/behaviors/highlight-matches.js";

let box;
afterEach(() => { box?.remove(); CSS.highlights.clear(); });

test("every match is painted, case ignored, and the DOM stays as it was", () => {
  box = document.createElement("ul");
  box.innerHTML = "<li>Pasta with tomatoes</li><li>Fresh <b>pasta</b> dough</li><li>Bread</li>";
  document.body.append(box);
  const before = box.innerHTML;
  const done = highlightMatches(box, "PASTA");
  expect(done).toMatchObject({ count: 2, supported: true });
  expect(box.innerHTML).toBe(before);
  expect(box.classList.contains("jn-marked")).toBe(true);
  expect(CSS.highlights.get("jn-match").size).toBe(2);
  expect(getComputedStyle(box.querySelector("b"), "::highlight(jn-match)").backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  done.clear();
  expect(CSS.highlights.get("jn-match").size).toBe(0);
  expect(box.classList.contains("jn-marked")).toBe(false);
});

test("letters that change length when lowercased do not move the matches", () => {
  box = document.createElement("p");
  box.textContent = "İstanbul and Ankara";
  document.body.append(box);
  highlightMatches(box, "ankara");
  expect([...CSS.highlights.get("jn-match")][0].toString()).toBe("Ankara");
});

test("an older handle's clear() leaves a newer search painted", () => {
  box = document.createElement("p");
  box.textContent = "one two";
  document.body.append(box);
  const old = highlightMatches(box, "one");
  highlightMatches(box, "two");
  old.clear();
  expect(box.classList.contains("jn-marked")).toBe(true);
  expect(CSS.highlights.get("jn-match").size).toBe(1);
});

test("a new search replaces the container's old matches, an empty one clears them", () => {
  box = document.createElement("p");
  box.textContent = "one two one";
  document.body.append(box);
  highlightMatches(box, "one");
  expect(CSS.highlights.get("jn-match").size).toBe(2);
  highlightMatches(box, "two");
  expect(CSS.highlights.get("jn-match").size).toBe(1);
  expect(highlightMatches(box, "  ").count).toBe(0);
  expect(CSS.highlights.get("jn-match").size).toBe(0);
});
