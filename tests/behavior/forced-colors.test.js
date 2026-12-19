// Windows high contrast: with forced colors on, the browser drops author backgrounds. Every state that
// joinery shows with a fill must still be told apart (packages/core/css/forced-colors.css).
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { commands } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";
import { mountComponent } from "./mount.js";

let mounted;
const bg = el => getComputedStyle(el).backgroundColor;
const page = () => getComputedStyle(document.body).backgroundColor;
beforeAll(async () => {
  document.body.classList.add("jn-root");
  await commands.emulateMedia({ forcedColors: "active" });
});
afterAll(async () => { await commands.emulateMedia({ forcedColors: "none" }); });
afterEach(() => mounted?.destroy());

test("forced colors are on", () => {
  expect(matchMedia("(forced-colors: active)").matches).toBe(true);
});

for (const framework of ["react", "vue", "svelte"]) {
  test(`the pressed option stays pressed (${framework})`, async () => {
    mounted = await mountComponent(framework, "SegmentedControl",
      { props: { label: "Theme", value: "plain", options: [{ value: "plain", label: "plain" }, { value: "blue", label: "blue" }] } });
    const [on, off] = mounted.target.querySelectorAll(".jn-segmented__option");
    expect(bg(on)).not.toBe(bg(off));
  });

  test(`an on switch looks different from an off one (${framework})`, async () => {
    mounted = await mountComponent(framework, "ToggleSwitch", { props: { label: "Autoplay videos", checked: true } });
    const onTrack = bg(mounted.target.querySelector(".jn-switch__track"));
    mounted.destroy();
    mounted = await mountComponent(framework, "ToggleSwitch", { props: { label: "Autoplay videos", checked: false } });
    expect(onTrack).not.toBe(bg(mounted.target.querySelector(".jn-switch__track")));
  });

  test(`the progress fill shows against its track (${framework})`, async () => {
    mounted = await mountComponent(framework, "ProgressLine", { props: { label: "Upload", value: 40 } });
    const track = mounted.target.querySelector(".jn-progress");
    expect(bg(track.querySelector(".jn-progress__fill"))).not.toBe(bg(track));
  });

  test(`the marker stays marked (${framework})`, async () => {
    mounted = await mountComponent(framework, "Mark", { text: "only shown" });
    expect(bg(mounted.target.querySelector(".jn-mark"))).not.toBe(page());
  });

  test(`a badge's dot stays visible (${framework})`, async () => {
    mounted = await mountComponent(framework, "Badge", { props: { dot: true, label: "new" } });
    expect(bg(mounted.target.querySelector(".jn-badge"))).not.toBe(page());
  });

  test(`a floating surface keeps an edge (${framework})`, async () => {
    mounted = await mountComponent(framework, "UndoToast", { props: { open: true, message: "Moved 3 videos" } });
    expect(getComputedStyle(mounted.target.querySelector(".jn-toast__box")).borderTopStyle).toBe("solid");
  });
}
