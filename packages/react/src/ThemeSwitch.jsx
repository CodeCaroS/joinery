import { useEffect, useState } from "react";
import { applyTheme, DEFAULT_THEMES, readTheme, saveTheme, STORAGE_KEY } from "@codecaros/joinery-core/behaviors/theme-store.js";
import { SegmentedControl } from "./SegmentedControl.jsx";
import { cx } from "./cx.js";

export const THEME_SWITCH_LABELS = { scheme: "Color mode", light: "Light", dark: "Dark", system: "System", theme: "Theme" };

/**
 * Color mode (light, dark, system) and theme, applied to the page at once and remembered.
 * themes: [{ value, label }], the first is the default; one theme hides the theme choice.
 * onChange({ theme, scheme }) after each pick.
 */
export function ThemeSwitch({ themes = DEFAULT_THEMES, labels, storageKey = STORAGE_KEY, onChange, className, ...rest }) {
  const text = { ...THEME_SWITCH_LABELS, ...labels };
  const [choice, setChoice] = useState({ theme: themes[0].value, scheme: "system" });
  // The stored choice is read after mount, so server and first client render agree.
  useEffect(() => {
    const stored = readTheme({ key: storageKey, themes: themes.map(t => t.value) });
    setChoice(stored);
    applyTheme(stored);
  }, [storageKey]);
  const pick = part => {
    const next = { ...choice, ...part };
    setChoice(next);
    saveTheme(next, { key: storageKey });
    applyTheme(next);
    onChange?.(next);
  };
  const schemes = ["light", "dark", "system"].map(value => ({ value, label: text[value] }));
  return (
    <div {...rest} className={cx("jn-theme-switch", className)} data-storage-key={storageKey !== STORAGE_KEY ? storageKey : undefined}>
      <SegmentedControl label={text.scheme} options={schemes} value={choice.scheme} onChange={scheme => pick({ scheme })} />
      {themes.length > 1 && (
        <SegmentedControl label={text.theme} options={themes} value={choice.theme} onChange={theme => pick({ theme })} />
      )}
    </div>
  );
}
