import { cx } from "./cx.js";

/**
 * Toggle switch for a setting that applies at once (no Save button). label says what is on:
 * "Autoplay videos", not "Autoplay?". onChange gets the new boolean.
 * disabled uses aria-disabled so it stays focusable and its reason can be read.
 */
export function ToggleSwitch({ label, checked = false, disabled = false, onChange, className, ...rest }) {
  return (
    <button {...rest} type="button" role="switch" className={cx("jn-switch", className)}
      aria-checked={checked ? "true" : "false"} aria-disabled={disabled ? "true" : undefined}
      onClick={() => { if (!disabled) onChange?.(!checked); }}>
      <span className="jn-switch__label">{label}</span>
      <span className="jn-switch__track" aria-hidden="true"><span className="jn-switch__thumb"></span></span>
    </button>
  );
}
