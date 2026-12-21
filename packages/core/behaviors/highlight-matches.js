// Marks every match of a search in a container with the CSS Custom Highlight API: no <mark> elements are
// added, so the DOM, the text that screen readers read and what the framework renders stay untouched.
// The container gets the class jn-marked; mark.css paints the highlight "jn-match" in the marker colors.
//   const done = highlightMatches(list, "pasta");   // -> { count, clear() }
// Where the API is missing (CSS.highlights undefined) nothing is painted and supported is false: wrap the
// matches in Mark components instead. Matching ignores case; the query is plain text, not a pattern.
const NAME = "jn-match";

export const highlightSupported = () => typeof CSS !== "undefined" && "highlights" in CSS && typeof Highlight === "function";

// A case-insensitive pattern finds the matches in the text as it is: lowercasing the text first can change
// its length ("İ" becomes two characters) and move every offset after it.
const pattern = query => new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu");

export function findRanges(root, query) {
  const needle = query?.trim();
  if (!needle) return [];
  const ranges = [];
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const m of node.data.matchAll(pattern(needle))) {
      const range = root.ownerDocument.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      ranges.push(range);
    }
  }
  return ranges;
}

// The latest search per container: an older handle's clear() leaves a newer search alone.
const current = new WeakMap();

export function highlightMatches(root, query, { name = NAME } = {}) {
  const ranges = findRanges(root, query);
  if (!highlightSupported()) return { count: ranges.length, supported: false, clear() {} };
  const own = CSS.highlights.get(name) ?? new Highlight();
  // Ranges of other containers stay; this container's earlier matches go.
  for (const r of [...own]) if (root.contains(r.startContainer)) own.delete(r);
  for (const r of ranges) own.add(r);
  CSS.highlights.set(name, own);
  root.classList.add("jn-marked");
  const handle = {
    count: ranges.length,
    supported: true,
    clear() {
      for (const r of ranges) own.delete(r);
      if (current.get(root) === handle) { current.delete(root); root.classList.remove("jn-marked"); }
    },
  };
  current.set(root, handle);
  return handle;
}
