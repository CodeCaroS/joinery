import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { rangeValues, rangeText, moveThumb, placeRange, createRangeTrack } from "@codecaros/joinery-core/behaviors/range.js";
import { cx } from "./cx.js";

/**
 * Range slider: value is a number (one thumb) or [low, high] (two thumbs that cannot pass each other).
 * label names the group; lowLabel / highLabel name the thumbs. format ("{value} €") is shown below the track
 * and read as each thumb's value; toText joins low and high. onChange(value) with the same shape as value.
 */
export function RangeSlider({ label, value = 0, min = 0, max = 100, step = 1, lowLabel = "Minimum", highLabel = "Maximum",
  format = "{value}", toText = "to", onChange, className, ...rest }) {
  const [values, setValues] = useState(() => rangeValues(value));
  useEffect(() => setValues(rangeValues(value)), [JSON.stringify(value)]);
  const track = useRef(null);
  useLayoutEffect(() => placeRange(track.current));
  useEffect(() => createRangeTrack(track.current).destroy, []);
  const names = values.length === 2 ? [lowLabel, highLabel] : [label];
  const move = (i, event) => {
    const next = moveThumb(values, i, event.target.value);
    event.target.value = String(next[i]);
    setValues(next);
    onChange?.(values.length === 2 ? next : next[0]);
  };
  return (
    <fieldset {...rest} className={cx("jn-range", className)} data-format={format} data-to={toText}>
      <legend className="jn-range__legend">{label}</legend>
      <div ref={track} className="jn-range__track">
        {values.map((v, i) => (
          <input key={i} type="range" className="jn-range__input" aria-label={names[i]} min={min} max={max} step={step}
            value={v} aria-valuetext={rangeText(format, v)} onChange={e => move(i, e)} />
        ))}
      </div>
      <p className="jn-range__values" aria-hidden="true">{values.map(v => rangeText(format, v)).join(` ${toText} `)}</p>
    </fieldset>
  );
}
