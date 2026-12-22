// Turns every (pointer: coarse) block on, as a touch screen would, and returns how to switch it off again.
export function asTouch() {
  const found = [];
  const walk = list => {
    for (const rule of list) {
      if (rule.styleSheet) walk(rule.styleSheet.cssRules);
      if (rule.media?.mediaText.startsWith("(pointer: coarse)")) found.push([rule, rule.media.mediaText, "all"]);
      if (rule.media?.mediaText === "not (pointer: coarse)") found.push([rule, rule.media.mediaText, "not all"]);
      if (rule.cssRules) walk(rule.cssRules);
    }
  };
  for (const sheet of document.styleSheets) walk(sheet.cssRules);
  for (const [rule, media, now] of found) rule.media.mediaText = now === "all" ? media.replace("(pointer: coarse)", "all") : now;
  return () => { for (const [rule, media] of found) rule.media.mediaText = media; };
}
