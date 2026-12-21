// A checkbox or radio sits centered on the first line of its label (#189), at the default text size and
// when the page's text is larger (iOS text size, zoom), also when the label wraps.
import { afterEach, expect, test } from "vitest";
import "@codecaros/joinery-core/joinery.css";

// As in an app: the page carries the text size and line height (base.css).
document.body.classList.add("jn-root");
let box;
afterEach(() => { box?.remove(); document.documentElement.style.fontSize = ""; });
const make = html => { box = document.createElement("div"); box.style.width = "240px"; box.innerHTML = html; document.body.append(box); };
const lineBoxCenter = label => label.getBoundingClientRect().top + parseFloat(getComputedStyle(label).lineHeight) / 2;
const center = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };

for (const size of ["16px", "21px"]) {
  test(`the checkbox is centered on the label's first line (${size} text)`, () => {
    document.documentElement.style.fontSize = size;
    make('<div class="jn-check"><input type="checkbox" class="jn-check__input" id="c"><label class="jn-check__label" for="c">Send me the monthly newsletter by e-mail, every month</label></div>');
    const label = box.querySelector("label");
    expect(Math.abs(center(box.querySelector("input")) - lineBoxCenter(label))).toBeLessThanOrEqual(1);
  });
  test(`the radio is centered on the label's first line (${size} text)`, () => {
    document.documentElement.style.fontSize = size;
    make('<fieldset class="jn-radios"><legend class="jn-radios__legend">Size</legend><div class="jn-radios__options"><label class="jn-radios__option"><input type="radio" class="jn-radios__input" name="s"><span class="jn-radios__label">A long option that wraps onto a second line</span></label></div></fieldset>');
    expect(Math.abs(center(box.querySelector("input")) - lineBoxCenter(box.querySelector(".jn-radios__label")))).toBeLessThanOrEqual(1);
  });
}
