import { useLayoutEffect, useRef } from "react";
import { layoutTimeline, placeTimeline } from "@codecaros/joinery-core/behaviors/timeline.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Timeline lanes: lanes ([{ label, tone: "plain" | "marker", events: [{ start, end, text }] }]) on one time axis of
 * duration seconds. Each event is a button; onSeek(start) when one is activated. label names the whole timeline;
 * rangeLabel words each event's span ("{start} to {end}").
 */
export function Timeline({ label, duration, lanes = [], rangeLabel = "{start} to {end}", onSeek, className, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const layout = layoutTimeline({ duration, lanes, rangeLabel });
  useLayoutEffect(() => placeTimeline(ref.current));
  return (
    <section {...rest} ref={refs} className={cx("jn-timeline", className)} aria-label={label}>
      {layout.lanes.map(lane => (
        <div key={lane.label} className="jn-timeline__lane">
          <p className="jn-timeline__name"><span className={cx("jn-timeline__swatch", lane.tone === "marker" && "jn-timeline__swatch--marker")} aria-hidden="true"></span>{lane.label}</p>
          <ul className="jn-timeline__track" aria-label={lane.label} data-rows={lane.rows}>
            {lane.events.map(e => (
              <li key={`${e.start}-${e.text}`} className="jn-timeline__event" data-at={e.at} data-span={e.span} data-row={e.row}>
                <button type="button" className={cx("jn-timeline__block", lane.tone === "marker" && "jn-timeline__block--marker")} data-start={e.start} onClick={() => onSeek?.(e.start)}>
                  <span className="jn-sr">{e.label}: </span>{e.text}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="jn-timeline__axis" aria-hidden="true">
        {layout.ticks.map(t => <span key={t.time} className="jn-timeline__tick" data-at={t.at}>{t.label}</span>)}
      </div>
    </section>
  );
}
