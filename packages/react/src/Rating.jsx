import { ratingSteps, ratingFilled, ratingText } from "@codecaros/joinery-core/behaviors/rating.js";
import { cx } from "./cx.js";

/**
 * Rating: stars as a radio group to give a rating, or (readOnly) a row of stars that is read as "4 of 5".
 * Input: id names the group (the radios' name, the first radio's id); label is the question ("Rate this
 * recipe"); each star has its number written under it, so every choice has a visible name. value is the
 * chosen number; onChange gets it. With onChange the group is controlled, without it value is where it starts.
 * readOnly: value may have decimals (the stars round, the text keeps them); text sets the words, with
 * {value} and {max}. Filled and empty stars differ in shape, not only in color.
 */
export function Rating({ id, label, value, max = 5, readOnly = false, text = "{value} of {max}", onChange, className, ...rest }) {
  if (readOnly) {
    const filled = ratingFilled(value, max);
    return (
      <span {...rest} className={cx("jn-rating", "jn-rating--display", className)} role="img" aria-label={ratingText(value, max, text)}>
        {ratingSteps(max).map(n => <span key={n} className={cx("jn-rating__star", n <= filled && "jn-rating__star--on")} aria-hidden="true"></span>)}
      </span>
    );
  }
  return (
    <fieldset {...rest} className={cx("jn-rating", className)}>
      <legend className="jn-rating__legend">{label}</legend>
      <div className="jn-rating__options">
        {ratingSteps(max).map(n => (
          <label key={n} className="jn-rating__option">
            <input type="radio" className="jn-rating__input" id={n === 1 ? id : `${id}-${n}`} name={id} value={n}
              {...(onChange ? { checked: n === value } : { defaultChecked: n === value })} onChange={() => onChange?.(n)} />
            <span className="jn-rating__star" aria-hidden="true"></span>
            <span className="jn-rating__number">{n}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
