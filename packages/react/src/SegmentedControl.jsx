import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * Segmented control. options: [{ value, label }]; value: the selected value; onChange(value).
 * label names the group for screen readers.
 */
export function SegmentedControl({ label, options, value, onChange, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-segmented", className)} role="group" aria-label={label}>
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          className="jn-segmented__option"
          data-value={option.value}
          aria-pressed={option.value === value ? "true" : "false"}
          onClick={() => onChange?.(option.value)}
        ><IconText icons={option}>{option.label}</IconText></button>
      ))}
    </div>
  );
}
