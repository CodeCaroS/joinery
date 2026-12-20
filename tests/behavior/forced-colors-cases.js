// The components forced-colors.test.js mounts. jinja-setup.js renders them with the macros too.
export const CASES = {
  pressed: ["SegmentedControl", { props: { label: "Theme", value: "plain", options: [{ value: "plain", label: "plain" }, { value: "blue", label: "blue" }] } }],
  switchOn: ["ToggleSwitch", { props: { label: "Autoplay videos", checked: true } }],
  switchOff: ["ToggleSwitch", { props: { label: "Autoplay videos", checked: false } }],
  progress: ["ProgressLine", { props: { label: "Upload", value: 40 } }],
  mark: ["Mark", { text: "only shown" }],
  badge: ["Badge", { props: { dot: true, label: "new" } }],
  combobox: ["Combobox", { props: { id: "fc-country", label: "Country", options: [{ value: "at", label: "Austria" }, { value: "be", label: "Belgium" }] } }],
  toast: ["UndoToast", { props: { open: true, message: "Moved 3 videos" } }],
};
