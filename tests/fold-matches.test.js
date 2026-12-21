// Accent-insensitive matching (Autocomplete): the ranges point at the real text, also after emoji and
// characters outside the basic plane, and a decomposed letter keeps its mark.
import { expect, test } from "vitest";
import { foldedMatches } from "../packages/core/behaviors/highlight-matches.js";

const marked = (text, q) => foldedMatches(text, q).map(([a, b]) => text.slice(a, b));

test("accents and case are ignored, the real letters are marked", () => {
  expect(marked("Zürich", "zur")).toEqual(["Zür"]);
  expect(marked("Zu\u0308rich", "zur")).toEqual(["Zu\u0308r"]);
  expect(marked("Zürich", "zü")).toEqual(["Zü"]);
  expect(marked("Bern, Berlin", "ber")).toEqual(["Ber", "Ber"]);
});

test("emoji and other long characters before or inside the match keep the offsets right", () => {
  expect(marked("🇩🇪 Berlin", "ber")).toEqual(["Ber"]);
  expect(marked("Café 𝐀 Bern", "bern")).toEqual(["Bern"]);
  expect(marked("a😀b", "😀")).toEqual(["😀"]);
});
