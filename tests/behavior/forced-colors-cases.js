// The components forced-colors.test.js mounts. jinja-setup.js renders them with the macros too.
export const CASES = {
  pressed: ["SegmentedControl", { props: { label: "Theme", value: "plain", options: [{ value: "plain", label: "plain" }, { value: "blue", label: "blue" }] } }],
  switchOn: ["ToggleSwitch", { props: { label: "Autoplay videos", checked: true } }],
  switchOff: ["ToggleSwitch", { props: { label: "Autoplay videos", checked: false } }],
  progress: ["ProgressLine", { props: { label: "Upload", value: 40 } }],
  tabs: ["Tabs", { props: { id: "fc-tabs", label: "Account", tabs: [{ value: "profile", label: "Profile", content: "Name" }, { value: "security", label: "Security", content: "Password" }] } }],
  mark: ["Mark", { text: "only shown" }],
  badge: ["Badge", { props: { dot: true, label: "new" } }],
  combobox: ["Combobox", { props: { id: "fc-country", label: "Country", options: [{ value: "at", label: "Austria" }, { value: "be", label: "Belgium" }] } }],
  fieldOn: ["TextField", { props: { id: "fc-name", label: "Name", value: "Ada" } }],
  fieldOff: ["TextField", { props: { id: "fc-name", label: "Name", value: "Ada", disabled: true } }],
  calendar: ["Calendar", { props: { value: "2026-03-12", today: "2026-03-13" } }],
  heatmap: ["Heatmap", { props: { preset: "year", year: 2026, label: "Reading", values: { "2026-03-02": 1 }, current: "2026-03-13", start: "2026-03-01", end: "2026-03-08" } }],
  tree: ["TreeView", { props: { id: "fc-tree", label: "Folders", value: "notes", items: [{ value: "inbox", label: "Inbox" }, { value: "notes", label: "Notes" }] } }],
  rating: ["Rating", { props: { id: "fc-rating", label: "Rate", value: 2, max: 3 } }],
  toast: ["UndoToast", { props: { open: true, message: "Moved 3 videos" } }],
};
