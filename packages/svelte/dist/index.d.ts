// Generated from joinery's registry by scripts/component-types.mjs.
import type { Component, ComponentConstructorOptions, Snippet, SvelteComponent } from "svelte";
import type { SvelteHTMLElements } from "svelte/elements";

/** An icon for setIcons(): an icon font's classes, a Font Awesome icon object, your own paths, or stroke paths. */
export type IconSource =
  | string
  | readonly string[]
  | { icon: readonly [number, number, ...unknown[]] }
  | { viewBox?: string; paths: readonly string[]; filled?: boolean };
/** Replaces icons by name, or adds names of your own. Call it once, before the first render (on the server too). */
export function setIcons(icons: Record<string, IconSource>): void;

export type AccordionItem = { summary: string; content?: string; open?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type AccordionProps = Omit<SvelteHTMLElements["div"], "items" | "name" | "panel" | "ontoggle" | "children"> & {
  /** The panels in order; content is the panel's text, open starts it open. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  items: readonly AccordionItem[];
  /** Makes it exclusive: only one panel open at a time (the HTML name attribute on details). Unique on the page. */
  name?: string;
  /** Richer panel content. React: a function, Vue: the scoped slot panel, Svelte: a snippet, Jinja: a macro. */
  panel?: Snippet<[AccordionItem]>;
  /** A panel opened or closed, with { index, open }. React: onToggle, Vue: @toggle, Svelte: ontoggle, joinery.js: joinery:toggle on the Accordion. */
  ontoggle?: (value: { index: number; open: boolean }) => void;
};
/** A stack of Disclosures with one shared line between them; several can be open at once, or only one when it has a name. */
export const Accordion: Component<AccordionProps, {}, "">;

export type ActionBarProps = Omit<SvelteHTMLElements["div"], "children"> & {
  /** The buttons, the main action first; a StatusMessage may follow them. Jinja: the caller. */
  children?: Snippet;
};
/** The buttons of a long form or page, kept at the bottom of the window while the content above scrolls. */
export const ActionBar: Component<ActionBarProps, {}, "">;

export type ActiveFiltersItem = { id: string; label: string };
export type ActiveFiltersProps = Omit<SvelteHTMLElements["div"], "id" | "items" | "emptyFocus" | "texts" | "onremove" | "onclear" | "children"> & {
  /** Required; the label id is derived from it. */
  id: string;
  /** The active filters. */
  items?: readonly ActiveFiltersItem[];
  /** Id of the element that takes focus when no filter is left (the last one removed, or Clear), such as the search field or the results heading (a heading needs tabindex="-1" to take focus). Without it focus would fall to the page's start. */
  emptyFocus?: string;
  /** "Active filters", "Remove {label}", "Clear filters" by default. */
  texts?: { active?: string; remove?: string; clear?: string };
  /** The filter's id. React: onRemove, Vue: @remove, Svelte: onremove. */
  onremove?: (value: string) => void;
  /** Remove all. React: onClear, Vue: @clear, Svelte: onclear. */
  onclear?: () => void;
};
/** What narrows the list right now: one input chip per filter with its own remove button, and "Clear filters". */
export const ActiveFilters: Component<ActiveFiltersProps, {}, "">;

export type ActivityIndicatorProps = Omit<SvelteHTMLElements["span"], "state" | "label" | "names" | "children"> & {
  /** The state, with StatusTag's names: waiting, running, done, failed. */
  state?: "neutral" | "running" | "ok" | "failed";
  /** Optional visible name; then the glyph is decoration and the text is read. */
  label?: string;
  /** Names read when no label is shown (ACTIVITY_NAMES by default: Waiting, Running, Done, Failed). */
  names?: { neutral?: string; running?: string; ok?: string; failed?: string };
};
/** A small glyph for waiting, running, done or failed, each with its own shape and a name. */
export const ActivityIndicator: Component<ActivityIndicatorProps, {}, "">;

export type AppBarItem = { href: string; label: string; current?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type AppBarProps = Omit<SvelteHTMLElements["header"], "title" | "home" | "logo" | "items" | "navLabel" | "skipTo" | "skipLabel" | "withBottomBar" | "children"> & {
  /** Name of the site or app; names the home link. */
  title: string;
  /** Where the title links to. */
  home?: string;
  /** Optional decorative logo (Vue: #logo slot, Svelte: logo snippet, Jinja: Markup). */
  logo?: Snippet;
  /** Main destinations; current marks the page you are on. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  items?: readonly AppBarItem[];
  /** Names the navigation. */
  navLabel?: string;
  /** Id of the main content for the skip link; null for none. */
  skipTo?: string | null;
  /** Text of the skip link. */
  skipLabel?: string;
  /** Leaves the navigation out under 600px, for an app that shows it in a BottomBar there. The same links twice on a phone take room and add stops. */
  withBottomBar?: boolean;
  /** Tools at the end, such as a ThemeSwitch. */
  children?: Snippet;
};
/** The page header: a skip link, the name linking home, the main navigation with the current page marked, and room for tools such as the ThemeSwitch. */
export const AppBar: Component<AppBarProps, {}, "">;

export type AspectRatioProps = Omit<SvelteHTMLElements["div"], "ratio" | "children"> & {
  /** Width to height; an unknown ratio falls back to 16/9. */
  ratio?: "1/1" | "4/3" | "3/2" | "16/9" | "3/4" | "9/16";
  /** The picture, video or iframe; it fills the box (object-fit: cover). */
  children?: Snippet;
};
/** A box that keeps one ratio, such as 16:9, while its width changes; the picture or video inside fills it and is cropped, never stretched. */
export const AspectRatio: Component<AspectRatioProps, {}, "">;

export type AutocompleteProps = Omit<SvelteHTMLElements["input"], "id" | "label" | "suggestions" | "value" | "filter" | "loading" | "hint" | "error" | "placeholder" | "texts" | "onchange" | "children"> & {
  /** Required; the input's id. The list is {id}-list, suggestions {id}-opt-{n}. */
  id: string;
  /** The visible label. */
  label: string;
  /** The texts to suggest. They are filtered by what is typed (case and accents ignored), unless filter is false. */
  suggestions?: readonly string[];
  /** Controlled: the text. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: string;
  /** false: the app filters (it hears change and sets suggestions), e.g. from a server. */
  filter?: boolean;
  /** The app is loading suggestions: the list says so and is aria-busy. */
  loading?: boolean;
  /** Help below the field. */
  hint?: string;
  /** Error below the field; sets aria-invalid. */
  error?: string;
  /** An example, never instead of the label. */
  placeholder?: string;
  /** Status texts for another language: "{count} suggestions", "1 suggestion", "No suggestions", "Loading…". */
  texts?: { results?: string; one?: string; none?: string; loading?: string };
  /** With the text, as it is typed and when a suggestion is taken. React: onChange, Vue: update:modelValue, Svelte: onchange, enhance.js: joinery:change. */
  onchange?: (value: string) => void;
};
/** A text field that suggests completions while people type, and lets them keep their own text: places, earlier searches, tags. The typed part of each suggestion is quieter, so what it adds stands out. */
export const Autocomplete: Component<AutocompleteProps, {}, "value">;

export type AvatarGroupPeopleItem = { name: string; src?: string };
export type AvatarGroupProps = Omit<SvelteHTMLElements["div"], "label" | "people" | "max" | "size" | "moreText" | "children"> & {
  /** Names the group, e.g. "Editors". */
  label: string;
  /** Everyone in the group, in order. */
  people: readonly AvatarGroupPeopleItem[];
  /** How many avatars are shown before +n. */
  max?: number;
  /** Size of every avatar. */
  size?: "m" | "s";
  /** What +n is read as; {n} is the number. */
  moreText?: string;
};
/** The first few people of a list as avatars, then +n for the rest. */
export const AvatarGroup: Component<AvatarGroupProps, {}, "">;

export type AvatarProps = Omit<SvelteHTMLElements["span"], "name" | "src" | "size" | "decorative" | "children"> & {
  /** The person's name: read as the avatar's name and the source of the initials. */
  name: string;
  /** Optional picture URL. */
  src?: string;
  /** m 44px (the touch target), s 24px (the minimum target), for lists and inline text. */
  size?: "m" | "s";
  /** Hides the avatar from screen readers when the name is written right beside it, so it isn't read twice. */
  decorative?: boolean;
};
/** A person's picture, or their initials when there is no picture or it fails to load. */
export const Avatar: Component<AvatarProps, {}, "">;

export type BadgeProps = Omit<SvelteHTMLElements["span"], "count" | "max" | "label" | "dot" | "children"> & {
  /** What is counted. At 0 nothing is rendered. */
  count?: number;
  /** Highest number shown; above it the badge shows "99+". */
  max?: number;
  /** What the count means, read after it: "unread". For a dot, what is new: "new". */
  label?: string;
  /** With no count: show a dot instead of nothing. */
  dot?: boolean;
};
/** A count or a dot inside another element, e.g. unread messages on a navigation item. The number is capped on screen; the full count is read as part of the element's name. */
export const Badge: Component<BadgeProps, {}, "">;

export type BarChartDataItem = { label: string; value: number };
export type BarChartProps = Omit<SvelteHTMLElements["figure"], "title" | "summary" | "data" | "max" | "unit" | "children"> & {
  /** What is measured, with the unit if there is one. */
  title: string;
  /** The one thing to take away. */
  summary?: string;
  /** The bars in the order to show; sort them when ranking is the point. Values are shown as given, so format them first; negative values draw as empty bars. */
  data: readonly BarChartDataItem[];
  /** The value of a full bar. The largest value when left out; set it to compare several charts on one scale. */
  max?: number;
  /** Written after every value: "videos". */
  unit?: string;
};
/** Horizontal bars from zero, with the label and the value written beside each bar, so the chart reads as a list without the picture. */
export const BarChart: Component<BarChartProps, {}, "">;

export type BottomBarItem = { href: string; label: string; icon?: string | Snippet; current?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type BottomBarProps = Omit<SvelteHTMLElements["nav"], "label" | "items" | "children"> & {
  /** Names the navigation, e.g. "Main". */
  label: string;
  /** Three to five destinations. iconStart and iconEnd are icons before and after the label: a name, or your own element. icon sits above the label. */
  items: readonly BottomBarItem[];
};
/** Three to five top-level destinations in a bar at the bottom of compact windows, each with a visible label. */
export const BottomBar: Component<BottomBarProps, {}, "">;

export type BottomSheetProps = Omit<SvelteHTMLElements["dialog"], "id" | "title" | "open" | "closeLabel" | "children" | "onclose"> & {
  /** Required; the title id is derived from it. */
  id: string;
  /** Sheet title. */
  title: string;
  /** Opens with showModal(), closes with close(). */
  open?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Short content or a few actions. */
  children?: Snippet;
  /** On the close button, Escape or a swipe down. Keep your open state in sync here. React: onClose, Vue: @close, Svelte: onclose. */
  onclose?: () => void;
};
/** A modal Dialog anchored to the bottom edge, for short tasks on phones. Slides up, can be swiped down, always has a close button. */
export const BottomSheet: Component<BottomSheetProps, {}, "">;

export type BreadcrumbsItem = { href?: string; label: string; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type BreadcrumbsProps = Omit<SvelteHTMLElements["nav"], "label" | "items" | "children"> & {
  /** Names the navigation. */
  label?: string;
  /** From home to the current page; the last item is the current page and needs no href. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  items: readonly BreadcrumbsItem[];
};
/** The path from home to the current page in the hierarchy, as a line of links ending in the current page as text. */
export const Breadcrumbs: Component<BreadcrumbsProps, {}, "">;

export type ButtonProps = Omit<SvelteHTMLElements["button"], "variant" | "size" | "type" | "disabled" | "loading" | "iconStart" | "iconEnd" | "children"> & {
  /** Visual weight. One primary per screen. */
  variant?: "primary" | "secondary" | "quiet" | "danger";
  /** small for dense rows and cards: 24 px high with a mouse, the WCAG 2.5.8 minimum, 44 px on touch. Never for the main action. */
  size?: "medium" | "small";
  /** Native button type. Defaults to button so it never submits a form by accident. */
  type?: "button" | "submit" | "reset";
  /** Sets aria-disabled and blocks clicks. Point aria-describedby at the text that says why. */
  disabled?: boolean;
  /** Sets aria-busy, keeps the width, shows a running line, blocks clicks. */
  loading?: boolean;
  /** An icon before the label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** The label. It names the action: "Create workspace", not "Submit". */
  children?: Snippet;
};
/** Starts an action. Four variants: primary, secondary, quiet and danger. */
export const Button: Component<ButtonProps, {}, "">;

export type CalendarProps = Omit<SvelteHTMLElements["div"], "value" | "month" | "today" | "min" | "max" | "marked" | "disabled" | "weekStart" | "monthNames" | "dayNames" | "texts" | "onchange" | "onmonth" | "children"> & {
  /** The chosen ISO day ("2026-03-12"); none by default. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: string;
  /** The month shown first ("2026-03") when no day is chosen; without it, the month of today. */
  month?: string;
  /** ISO day to mark (aria-current=date). Pass it from the app, so the server and the browser agree; without it the browser's or server's UTC date is used. */
  today?: string;
  /** First ISO day that can be chosen; earlier days are disabled and the keys stop there. */
  min?: string;
  /** Last ISO day that can be chosen. */
  max?: string;
  /** ISO days that carry something (entries, plans); a dot under the number and ", has entries" in the name. */
  marked?: readonly string[];
  /** ISO days that cannot be chosen; they stay reachable with the keys, as the APG date picker does. */
  disabled?: readonly string[];
  /** First day of the week: 1 Monday, 0 Sunday. */
  weekStart?: number;
  /** Twelve month names, for another language. */
  monthNames?: readonly string[];
  /** Seven weekday names starting on Sunday; the header shows the first two letters and reads the full name. */
  dayNames?: readonly string[];
  /** The words, in English by default: "Previous month", "Next month" and "has entries", for another language or another meaning of a mark. */
  texts?: { previous?: string; next?: string; marked?: string };
  /** With the ISO day chosen. React: onChange, Vue: update:modelValue, Svelte: onchange, Jinja: joinery:change. */
  onchange?: (value: string) => void;
  /** With the month now shown ("2026-04"), to load its marks. React: onMonth, Vue: @month, Svelte: onmonth, Jinja: joinery:month. */
  onmonth?: (value: string) => void;
};
/** One month of days to choose one: the chosen day filled, today ringed, days that carry something with a dot, days that can't be chosen faded and struck through. */
export const Calendar: Component<CalendarProps, {}, "value">;

export type CardProps = Omit<SvelteHTMLElements["article"], "id" | "title" | "href" | "image" | "duration" | "durationLabel" | "meta" | "price" | "comparePrice" | "compareLabel" | "level" | "ratio" | "emptyText" | "actions" | "children"> & {
  /** Required; the title id is derived from it. */
  id: string;
  /** The item's name, the link text. */
  title: string;
  /** Where the card goes; passes safeHref. Without it the title is plain text, for an item with no page of its own. */
  href?: string;
  /** The picture; without it emptyText shows. */
  image?: { src: string; alt?: string };
  /** "1:25", shown on the picture. */
  duration?: string;
  /** Read before the duration. */
  durationLabel?: string;
  /** One quiet line below the title. */
  meta?: string;
  /** The price as people read it, currency included: "$12", "12 €". */
  price?: string;
  /** A second price, crossed out beside the first. Only shown with price. */
  comparePrice?: string;
  /** Read before the crossed-out price. Say what it is: "Before", or "Separately" for a bundle. */
  compareLabel?: string;
  /** Heading level of the title. */
  level?: number;
  /** Picture ratio: 16:9, 3:4 or 1:1. */
  ratio?: "landscape" | "portrait" | "square";
  /** Shown without a picture. */
  emptyText?: string;
  /** React: actions prop, Vue: #actions slot, Svelte: actions snippet. */
  actions?: Snippet;
  /** Optional body, e.g. found text. */
  children?: Snippet;
};
/** One item of a collection with its picture, title, meta line, an optional price and a few actions. The title is the link and covers the card; actions stay usable above it. */
export const Card: Component<CardProps, {}, "">;

export type ChatComposerProps = Omit<SvelteHTMLElements["form"], "id" | "label" | "sendLabel" | "iconStart" | "iconEnd" | "name" | "hint" | "touchHint" | "onsend" | "children"> & {
  /** The field's id. */
  id: string;
  /** Names the field for screen readers, e.g. "Message to Ana". */
  label: string;
  /** The button's label. */
  sendLabel?: string;
  /** An icon before the send button's label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** The field's name, for a form sent without script. */
  name?: string;
  /** Hidden description of the field with a keyboard. */
  hint?: string;
  /** The same on touch screens. */
  touchHint?: string;
  /** With the trimmed text; then the field empties and keeps the focus. Empty messages are not sent. React: onSend, Vue: @send, Svelte: onsend, joinery.js: joinery:send. */
  onsend?: (value: string) => void;
};
/** The field to write the next message and its send button; with a keyboard Enter sends and Shift+Enter adds a line, and the field grows with the text where the browser can. */
export const ChatComposer: Component<ChatComposerProps, {}, "">;

export type ChatLogMessage = { id: string; author: string; text: string; time: string; datetime?: string; own?: boolean; attachments?: readonly { name: string; href: string; size?: string }[] };
export type ChatLogProps = Omit<SvelteHTMLElements["div"], "label" | "messages" | "children"> & {
  /** Names the log, e.g. "Chat with Ana". */
  label: string;
  /** Oldest first; time is the text shown, datetime the machine-readable moment. */
  messages: readonly ChatLogMessage[];
};
/** The messages of a conversation, oldest first, in a log region; own messages at the end side on the soft surface, every message named by its author. */
export const ChatLog: Component<ChatLogProps, {}, "">;

export type CheckboxGroupOption<V extends string = string> = { value: V; label: string; hint?: string };
export type CheckboxGroupProps<V extends string = string> = Omit<SvelteHTMLElements["fieldset"], "id" | "label" | "options" | "value" | "hint" | "error" | "scroll" | "onchange" | "children"> & {
  /** Required. The boxes' name and the first box's id, so an ErrorSummary link lands on it; the others get id-value. Option values become part of ids: keep them id-safe. The hint and the error take id-hint and id-error, so no option may have the value "hint" or "error". */
  id: string;
  /** The legend: the question, e.g. "Which days?". */
  label: string;
  /** The choices. Alphabetical, unless another order helps people more, such as the days of the week. */
  options: readonly CheckboxGroupOption<V>[];
  /** The ticked options. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: readonly V[];
  /** Optional help under the legend. */
  hint?: string;
  /** Error text. Says what to do, e.g. "Select at least one day". */
  error?: string;
  /** A long list scrolls in its own box, less than half the window high, so what follows it stays in reach. */
  scroll?: boolean;
  /** With all ticked values, in the order of the options. React: onChange, Vue: update:modelValue, Svelte: onchange. A value that is ticked but not among the options now, say while a search narrows them, stays in the list, at its end. */
  onchange?: (value: NoInfer<V>[]) => void;
};
/** A fieldset with a legend and one native checkbox per option: several answers to one question, sent with a form. */
export const CheckboxGroup: {
  new <V extends string = string>(options: ComponentConstructorOptions<CheckboxGroupProps<V>>): SvelteComponent<CheckboxGroupProps<V>> & { $$bindings?: "value" };
  <V extends string = string>(internal: unknown, props: CheckboxGroupProps<V>): {};
  z_$$bindings?: "value";
};

export type CheckboxProps = Omit<SvelteHTMLElements["input"], "id" | "label" | "hint" | "error" | "checked" | "todo" | "onchange" | "children"> & {
  /** Required; ties label, hint and error to the box. */
  id: string;
  /** What is chosen. */
  label: string;
  /** Optional detail. */
  hint?: string;
  /** Error text. */
  error?: string;
  /** React and Svelte: checked (bindable in Svelte). Vue: v-model. */
  checked?: boolean;
  /** For a list that is worked off, such as a shopping list: once ticked, the label is struck through and quiet. */
  todo?: boolean;
  /** With the new boolean. React: onChange, Vue: update:modelValue, Svelte: onchange. */
  onchange?: (value: boolean) => void;
};
/** A native checkbox with its label beside it, for choices sent with a form and for consent. */
export const Checkbox: Component<CheckboxProps, {}, "checked">;

export type CodeBlockProps = Omit<SvelteHTMLElements["div"], "code" | "label" | "language" | "lineNumbers" | "copyLabel" | "texts" | "wrap" | "oncopy" | "children"> & {
  /** The code, shown as text (never as HTML) and copied as it is. */
  code: string;
  /** Visible name in the bar and the name of the code region, e.g. "HTML". */
  label: string;
  /** Highlights the code: html, vue, svelte, css, js, ts, jsx, tsx, json, php, python, bash, jinja, sql, yaml (and aliases like typescript, py, sh, yml). Also set as class language-<x> on <code>. Unknown or missing: plain text. */
  language?: string;
  /** Numbers every line; the numbers are not copied. */
  lineNumbers?: boolean;
  /** The copy button's label, by default "Copy " and the label; it names what it copies, so several blocks on one page stay apart. */
  copyLabel?: string;
  /** Overrides the CopyButton's status texts. */
  texts?: { copied?: string; failed?: string };
  /** Wrap long lines instead of scrolling. */
  wrap?: boolean;
  /** After a successful copy, with the code. React: onCopy, Vue: @copy, Svelte: oncopy. */
  oncopy?: (value: string) => void;
};
/** Shown code with its name and a copy button in a bar on top, as one box: highlighted by language, line by line with optional line numbers, always the full width, scrolling inside the box. */
export const CodeBlock: Component<CodeBlockProps, {}, "">;

export type ComboboxOption = { value: string; label: string };
export type ComboboxProps<M extends boolean = boolean> = Omit<SvelteHTMLElements["input"], "id" | "label" | "options" | "value" | "multiple" | "filter" | "loading" | "hint" | "error" | "placeholder" | "name" | "texts" | "onchange" | "onsearch" | "children"> & {
  /** Required; the field's id. The list is {id}-list, options {id}-opt-{n}. */
  id: string;
  /** The visible label. */
  label: string;
  /** [{ value, label }]. */
  options?: readonly ComboboxOption[];
  /** Controlled: the chosen value, or with multiple the chosen values; render what change reports. Vue: v-model, Svelte: bind:value. */
  value?: M extends true ? readonly string[] : string;
  /** Several choices, shown as chips; the list stays open while picking. */
  multiple?: M;
  /** false: the app filters (it hears search and sets options), e.g. results from a server. */
  filter?: boolean;
  /** The app is loading options: the list says so and is aria-busy. */
  loading?: boolean;
  /** Help below the field. */
  hint?: string;
  /** Error below the field; sets aria-invalid. */
  error?: string;
  /** An example, never instead of the label. */
  placeholder?: string;
  /** The name in a form. The form sends the value, not the label: once for one choice, once per chosen value for several. */
  name?: string;
  /** { results: "{count} results", one, none, loading, remove: "Remove {label}", removed: "{label} removed" }. */
  texts?: { results?: string; one?: string; none?: string; loading?: string; remove?: string; removed?: string };
  /** A value was picked or removed; gets the new value (an array with multiple). React: onChange, Vue: update:modelValue, Svelte: onchange. */
  onchange?: (value: M extends true ? string[] : string) => void;
  /** The text changed; gets it. React: onSearch, Vue: @search, Svelte: onsearch, joinery.js: joinery:search. */
  onsearch?: (value: string) => void;
};
/** A text field that filters a list of options as you type (APG combobox with a listbox popup). One choice or several as chips, a status line with the number of results, and options the app loads itself. */
export const Combobox: {
  new <M extends boolean = false>(options: ComponentConstructorOptions<ComboboxProps<M>>): SvelteComponent<ComboboxProps<M>> & { $$bindings?: "value" };
  <M extends boolean = false>(internal: unknown, props: ComboboxProps<M>): {};
  z_$$bindings?: "value";
};

export type CommandMenuCommand = { id: string; label: string; keywords?: readonly string[]; shortcut?: string; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type CommandMenuProps = Omit<SvelteHTMLElements["dialog"], "id" | "open" | "commands" | "recent" | "label" | "placeholder" | "emptyText" | "runLabel" | "apple" | "onrun" | "onclose" | "children"> & {
  /** Required; ids of the list and options are derived from it. */
  id: string;
  /** Opens with showModal() and clears the search. */
  open?: boolean;
  /** shortcut is written with Mod, e.g. "Mod+Shift+L". iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  commands?: readonly CommandMenuCommand[];
  /** Command ids used last, most recent first; shown first while the search is empty. */
  recent?: readonly string[];
  /** Accessible name of the dialog, field and list. */
  label?: string;
  /** Placeholder of the search field. */
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText?: string;
  /** The main action named in the footer. */
  runLabel?: string;
  /** Format shortcuts for Apple platforms (⌘). Detected when left out; set it when rendering on the server. */
  apple?: boolean;
  /** With the command id, on Enter or a click. React: onRun, Vue: @run, Svelte: onrun. Close the menu and run it. */
  onrun?: (value: string) => void;
  /** On Escape or close(). Keep your open state in sync here. */
  onclose?: () => void;
};
/** A searchable list of commands in a modal: type to filter, arrows to move, Enter to run. Each entry shows its shortcut. */
export const CommandMenu: Component<CommandMenuProps, {}, "">;

export type ConfirmDialogProps = Omit<SvelteHTMLElements["dialog"], "id" | "title" | "open" | "confirmLabel" | "cancelLabel" | "iconStart" | "iconEnd" | "children" | "onconfirm" | "oncancel"> & {
  /** Required; the title id is derived from it. */
  id: string;
  /** The question, with the concrete thing. */
  title: string;
  /** Opens with showModal(), closes with close(). */
  open?: boolean;
  /** The risky outcome as a verb and an object: "Delete file". Add "anyway" when there is a reason not to. */
  confirmLabel: string;
  /** The safe outcome: "Keep file". Never "Cancel". */
  cancelLabel: string;
  /** An icon before the confirming button's label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** The consequence. */
  children?: Snippet;
  /** The risky button was chosen. React: onConfirm, Vue: @confirm, Svelte: onconfirm. */
  onconfirm?: () => void;
  /** The safe button, or Escape. React: onCancel, Vue: @cancel, Svelte: oncancel. Each choice reports once; set open to false on both. */
  oncancel?: () => void;
};
/** A Dialog that asks before a rare, serious action: it names the consequence, and both buttons name an outcome. */
export const ConfirmDialog: Component<ConfirmDialogProps, {}, "">;

export type ConsentBannerPurpose = { id: string; label: string; hint?: string };
export type ConsentBannerProps = Omit<SvelteHTMLElements["section"], "id" | "title" | "text" | "purposes" | "privacyHref" | "texts" | "ondecide" | "children"> & {
  /** Required; ties the title and the boxes together. */
  id: string;
  /** The question. */
  title: string;
  /** What is stored, by whom, for what. */
  text: string;
  /** One per purpose; without purposes there is no Choose. */
  purposes?: readonly ConsentBannerPurpose[];
  /** Link to the privacy policy. */
  privacyHref?: string;
  /** Overrides the button words. */
  texts?: { reject?: string; accept?: string; choose?: string; save?: string; privacy?: string; purposes?: string };
  /** With the ids agreed to: [] for Reject all, every id for Accept all, the checked ones for Save choice. React: onDecide, Vue: decide, Svelte: ondecide. Store the choice with a date and offer a way back to it, as easy as this one. */
  ondecide?: (value: string[]) => void;
};
/** Asks before anything that tracks or stores on the device runs. Reject all and Accept all are equal buttons side by side; Choose shows one unchecked box per purpose. */
export const ConsentBanner: Component<ConsentBannerProps, {}, "">;

export type CopyButtonProps = Omit<SvelteHTMLElements["span"], "value" | "texts" | "variant" | "size" | "iconStart" | "iconEnd" | "children" | "oncopy"> & {
  /** What is copied. */
  value: string;
  /** Overrides the English defaults (COPY_TEXTS). */
  texts?: { label?: string; copied?: string; failed?: string };
  /** The button's variant. */
  variant?: string;
  /** The button's size. */
  size?: "medium" | "small";
  /** An icon before the label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** The button's label, e.g. "Copy link". */
  children?: Snippet;
  /** After a successful copy, with the value. React: onCopy, Vue: @copy, Svelte: oncopy. */
  oncopy?: (value: string) => void;
};
/** A Button that puts a value on the clipboard and says so beside it, shown and announced; if the browser refuses, it says how to copy by hand. */
export const CopyButton: Component<CopyButtonProps, {}, "">;

export type DescriptionListItem = { label: string; value: string; href?: string; action?: string };
export type DescriptionListProps = Omit<SvelteHTMLElements["dl"], "items" | "layout" | "display" | "children"> & {
  /** The facts in order; each label once. href and action together add a link, e.g. "Change". */
  items: readonly DescriptionListItem[];
  /** rows: the value beside its label, a line between the facts. line: short facts side by side, each value under its label. */
  layout?: "rows" | "line";
  /** Optional, draws a value that is more than text, such as a link or a StatusTag. React: a function prop, Vue: the scoped slot display ({ item }), Svelte: a snippet, Jinja: a macro that takes the item. */
  display?: Snippet<[DescriptionListItem]>;
};
/** Facts as name and value in a real <dl>: in rows with an optional link at the end, or a few short ones side by side. */
export const DescriptionList: Component<DescriptionListProps, {}, "">;

export type DialogProps = Omit<SvelteHTMLElements["dialog"], "id" | "title" | "open" | "closeLabel" | "size" | "actions" | "children" | "onclose"> & {
  /** Required; the title id is derived from it. */
  id: string;
  /** Dialog title. */
  title: string;
  /** Opens with showModal(), closes with close(). */
  open?: boolean;
  /** Accessible name of the close button (✕). null leaves the button out: only for dialogs whose own actions include a way out, such as ConfirmDialog's Cancel. */
  closeLabel?: string;
  /** wide: 48rem instead of 32rem, for an editor or two columns. A question or a few fields read better at the default width. */
  size?: "default" | "wide";
  /** React: actions prop, Vue: #actions slot, Svelte: actions snippet, Jinja: HTML. The decisions the dialog asks for, primary last; the close button is always there besides. */
  actions?: Snippet;
  /** What the dialog says or asks. */
  children?: Snippet;
  /** On Escape or close(). Keep your open state in sync here. */
  onclose?: () => void;
};
/** A modal on native <dialog>. The page behind is blurred, not darkened. */
export const Dialog: Component<DialogProps, {}, "">;

export type DisclosureProps = Omit<SvelteHTMLElements["details"], "summary" | "open" | "name" | "iconStart" | "iconEnd" | "children" | "ontoggle"> & {
  /** The always visible heading. */
  summary: string;
  /** Starts open. Svelte: bind:open. */
  open?: boolean;
  /** Same name on several = exclusive accordion. */
  name?: string;
  /** An icon before the label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** What opens below the summary. */
  children?: Snippet;
  /** Opened or closed, by the user or the app; gets true when open. React: onToggle, Vue: @toggle, Svelte: ontoggle (or bind:open), joinery.js: joinery:toggle. */
  ontoggle?: (value: boolean) => void;
};
/** Native details and summary: a heading that opens the content below it. */
export const Disclosure: Component<DisclosureProps, {}, "open">;

export type DrawerItem = { href: string; label: string; current?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type DrawerProps = Omit<SvelteHTMLElements["dialog"], "id" | "title" | "items" | "side" | "open" | "closeLabel" | "children" | "onclose"> & {
  /** Required; the title id is derived from it. */
  id: string;
  /** Names the drawer and its navigation: "Menu", or what the details are about. */
  title: string;
  /** Destinations. Leave it out for a panel with content of its own; hrefs pass safeHref. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  items?: readonly DrawerItem[];
  /** The edge it slides in from: start for navigation, end (and wider) for details. */
  side?: "start" | "end";
  /** Opens with showModal(), closes with close(). */
  open?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** The content; with items it stands below the list, e.g. account and settings. */
  children?: Snippet;
  /** On the close button, Escape or a click beside it. Keep your open state in sync here, and close it when the route changes. React: onClose, Vue: @close, Svelte: onclose. */
  onclose?: () => void;
};
/** A modal side panel on <dialog>: the app's navigation at the start edge, or the details of what was pressed at the end edge. A click beside it, Escape or its close button closes it. */
export const Drawer: Component<DrawerProps, {}, "">;

export type EmptyStateProps = Omit<SvelteHTMLElements["div"], "title" | "children" | "action"> & {
  /** What is missing. */
  title: string;
  /** Why, and how it fills. */
  children?: Snippet;
  /** React: action prop, Vue: #action slot, Svelte: action snippet. */
  action?: Snippet;
};
/** What stands in an empty place: what is missing, why, and one way to fill it. */
export const EmptyState: Component<EmptyStateProps, {}, "">;

export type ErrorSummaryError = { field: string; text: string };
export type ErrorSummaryProps = Omit<SvelteHTMLElements["div"], "id" | "errors" | "title" | "attempt" | "children"> & {
  /** Required. Names the summary by its heading and is stable across server and client. */
  id: string;
  /** field is the id of the input to focus (required): for a date of three fields the first wrong one, for radios and checkboxes the first option. text is the field's own message, word for word. Empty renders nothing. The errors of the last submit, never live ones: the summary takes the focus when it appears. */
  errors?: readonly ErrorSummaryError[];
  /** The heading. */
  title?: string;
  /** Count of failed submits. When it changes while the summary is shown, focus moves to it again. */
  attempt?: number;
};
/** After a failed submit, every problem of the form as a link to its field, at the top of the page. It takes focus when it appears. */
export const ErrorSummary: Component<ErrorSummaryProps, {}, "">;

export type FileUploadFile = { id: string; name: string; size?: number; state: "uploading" | "processing" | "done" | "failed"; progress?: number; detail?: string; error?: string };
export type FileUploadProps = Omit<SvelteHTMLElements["div"], "label" | "hint" | "accept" | "multiple" | "files" | "removable" | "texts" | "onadd" | "onretry" | "onremove" | "children"> & {
  /** What to do, e.g. "Add videos". */
  label: string;
  /** Optional second line. */
  hint?: string;
  /** Passed to the input, e.g. "video/*". A hint for the picker only: the server still checks. */
  accept?: string;
  /** Allow several files. */
  multiple?: boolean;
  /** The files and their state, kept by the app. id must be unique on the page and without spaces: Retry points to the error by it. */
  files?: readonly FileUploadFile[];
  /** Show a Remove button per file. */
  removable?: boolean;
  /** Overrides the words: uploading, processing, done, failed, retry, remove, list, and the status line summary ("{done} of {total} uploaded") and failedSummary ("{failed} failed"). */
  texts?: { uploading?: string; processing?: string; done?: string; failed?: string; retry?: string; remove?: string; list?: string; summary?: string; failedSummary?: string };
  /** With the chosen or dropped File objects. React: onAdd, Vue: @add, Svelte: onadd. Send them with uploadFile(). */
  onadd?: (value: File[]) => void;
  /** With a file id. React: onRetry, Vue: @retry, Svelte: onretry. */
  onretry?: (value: string) => void;
  /** With a file id. React: onRemove, Vue: @remove, Svelte: onremove. */
  onremove?: (value: string) => void;
};
/** A drop zone that is also the file button, and one row per file with its own state, progress and error. */
export const FileUpload: Component<FileUploadProps, {}, "">;

export type FilterBarProps = Omit<SvelteHTMLElements["section"], "label" | "result" | "sticky" | "children"> & {
  /** Names the region. */
  label?: string;
  /** The result count line. */
  result?: string;
  /** Stays at the top while the list scrolls. */
  sticky?: boolean;
  /** The controls. */
  children?: Snippet;
};
/** Search, filters and sort above a list, with one politely announced line for the result count. Optionally sticky. */
export const FilterBar: Component<FilterBarProps, {}, "">;

export type FilterChipsOption<V extends string = string> = { value: V; label: string; count?: number; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type FilterChipsProps<V extends string = string> = Omit<SvelteHTMLElements["div"], "id" | "label" | "options" | "value" | "visible" | "texts" | "onchange" | "children"> & {
  /** Required; label and list ids are derived from it. */
  id: string;
  /** Names the group, e.g. "Tags". */
  label: string;
  /** The chips, in the order shown. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  options: readonly FilterChipsOption<V>[];
  /** Chosen values. React: value + onChange(values), Vue: v-model, Svelte: bind:value. */
  value?: readonly V[];
  /** How many show before the rest fold behind "Show n more". Chosen chips always show. */
  visible?: number;
  /** "Show {n} more" and "Show fewer" by default. */
  texts?: { more?: string; less?: string };
  /** The new array of values, in the order of the options. */
  onchange?: (value: NoInfer<V>[]) => void;
};
/** Toggle buttons that narrow a list, one per option, with an optional count. Square-cornered, and a pressed chip carries a check mark. */
export const FilterChips: {
  new <V extends string = string>(options: ComponentConstructorOptions<FilterChipsProps<V>>): SvelteComponent<FilterChipsProps<V>> & { $$bindings?: "value" };
  <V extends string = string>(internal: unknown, props: FilterChipsProps<V>): {};
  z_$$bindings?: "value";
};

export type HeatmapRow = (string | { key: string; label: string });
export type HeatmapColumn = (string | { key: string; label: string });
export type HeatmapProps = Omit<SvelteHTMLElements["div"], "label" | "preset" | "values" | "levels" | "current" | "year" | "month" | "date" | "fromYear" | "toYear" | "start" | "end" | "rows" | "columns" | "weekStart" | "monthNames" | "dayNames" | "selectable" | "onselect" | "children"> & {
  /** Required. What is tracked ("Reading"); the caption reads it with the period the preset shows. Without a preset it is the grid's whole name, so the table is never unnamed. */
  label: string;
  /** Lays out time. Without it, rows and columns are free labels. */
  preset?: "year" | "month" | "week" | "day" | "years";
  /** Level per cell key; missing cells are level 0. Keys: year and month "2026-03-12", week "2026-03-12T09", day "2026-03-12T09:15", years "2026-03", free "row/column" (the row's and column's key). */
  values?: Record<string, number>;
  /** 2 to 5 names, from nothing to the most; read with each cell and shown in the legend. */
  levels?: readonly string[];
  /** Key of the cell to mark as now (today, this hour): aria-current, the first Tab stop and where the grid scrolls to (without it, the first cell). Pass it from the app, so the server and the browser agree. */
  current?: string;
  /** preset year: the year shown. */
  year?: number;
  /** preset month: the month shown, "2026-03". */
  month?: string;
  /** preset week and day: an ISO day; week shows the week around it, from weekStart. Hours are wall-clock hours: every day has 24, so on the day summer time starts the skipped hour is still a cell, and on the day it ends the repeated hour is one cell. */
  date?: string;
  /** preset years: the first year shown, one row each. */
  fromYear?: number;
  /** preset years: the last year shown. */
  toYear?: number;
  /** preset year: first ISO day shown, within the year (default 1 January): a quarter on a phone. */
  start?: string;
  /** preset year: last ISO day shown, within the year (default 31 December). */
  end?: string;
  /** Without a preset: the row labels, top to bottom. A row's key (its label if not given) makes the first half of a cell key. Keys must be unique and should not contain "/", or two cells share a key and the arrow keys lose their place. */
  rows?: readonly HeatmapRow[];
  /** Without a preset: the column labels, start to end. Keys must be unique, as for rows. */
  columns?: readonly HeatmapColumn[];
  /** First day of the week: 1 Monday, 0 Sunday. */
  weekStart?: number;
  /** Twelve month names, for another language; headers show the first three letters. */
  monthNames?: readonly string[];
  /** Seven weekday names starting on Sunday. */
  dayNames?: readonly string[];
  /** Makes the cells buttons that report select. Set it only when choosing a cell does something. */
  selectable?: boolean;
  /** Only with selectable: with the key of the cell clicked or pressed. React: onSelect, Vue: select, Svelte: onselect, enhance.js: joinery:select. */
  onselect?: (value: string) => void;
};
/** A table of cells whose level shows as a dot that grows with it: free rows and columns, or a preset that lays out time (a year, a month, a week of hours, a day, several years). Each cell is named with its row, column and level, and is a button only when it can be chosen. */
export const Heatmap: Component<HeatmapProps, {}, "">;

export type HoldButtonProps = Omit<SvelteHTMLElements["button"], "duration" | "hint" | "confirmLabel" | "confirmedLabel" | "iconStart" | "iconEnd" | "children" | "onconfirm"> & {
  /** How long to hold, in milliseconds. */
  duration?: number;
  /** Instruction read by screen readers. */
  hint?: string;
  /** Comes before the action after a press that was not held: "Confirm: Delete all". */
  confirmLabel?: string;
  /** Said to screen readers before the action once it is confirmed: "Confirmed: Delete all". */
  confirmedLabel?: string;
  /** An icon before the label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** The action, e.g. "Delete all". */
  children?: Snippet;
  /** Fires once, after the full hold or after the second press. React: onConfirm, Vue: @confirm, Svelte: onconfirm. */
  onconfirm?: () => void;
};
/** A danger button that only fires after being held. The fill shows how long is left; letting go early cancels. */
export const HoldButton: Component<HoldButtonProps, {}, "">;

export type IconProps = Omit<SvelteHTMLElements["svg"], "name" | "label" | "optical" | "children"> & {
  /** Which icon: `add`, `minus`, `close`, `check`, `check-circle`, `chevron-down`, `chevron-up`, `chevron-left`, `chevron-right`, `arrow-left`, `arrow-right`, `search`, `menu`, `more`, `home`, `settings`, `user`, `calendar`, `eye`, `eye-closed`, `copy`, `trash`, `upload`, `download`, `filter`, `sort`, `bell`, `heart`, `star`, `play`, `pause`, `info`, `warning`, `edit`, `link`, `share`, `logout`, `refresh`. setIcons() replaces any of them or adds names of your own. An unknown name renders nothing. */
  name: string;
  /** Only for an icon that stands alone: its name (role=img). Beside words leave it out, the words name it. */
  label?: string;
  /** Nudges a one-sided glyph (play, arrow) an eighth of its size toward its open side. Glyphs are not mirrored right to left, so neither is the nudge. */
  optical?: boolean;
};
/** One of 38 recommended icons (Solar, Linear style), drawn with the text color, sized in em and stroked like the text beside it. Decoration next to words, a named image when it stands alone. */
export const Icon: Component<IconProps, {}, "">;

export type ImageGridItem = { src: string; alt: string; caption?: string };
export type ImageGridProps = Omit<SvelteHTMLElements["ul"], "items" | "label" | "ratio" | "eager" | "children"> & {
  /** The pictures; alt says what each shows. Nothing is rendered when empty. */
  items: readonly ImageGridItem[];
  /** Names the list for screen readers, e.g. "Photos from the trip". */
  label?: string;
  /** The ratio every picture is cropped to. */
  ratio?: "1/1" | "4/3" | "3/2" | "16/9" | "3/4" | "9/16";
  /** How many pictures from the start load at once, for a grid at the top of the page; the rest load lazily. */
  eager?: number;
};
/** Pictures in even rows, all cropped to one ratio, with an optional caption under each; as many columns as fit. */
export const ImageGrid: Component<ImageGridProps, {}, "">;

export type ImageViewerProps = Omit<SvelteHTMLElements["div"], "id" | "title" | "src" | "alt" | "label" | "panLabel" | "closeLabel" | "actions" | "children"> & {
  /** Required; the id of the dialog, its title id is derived from it. */
  id: string;
  /** Names the dialog and, for screen readers, the button. */
  title: string;
  /** The large picture. */
  src: string;
  /** What the picture shows. Required: it is the content of the dialog. */
  alt: string;
  /** The button's visible text. */
  label?: string;
  /** Names the scrolling region. */
  panLabel?: string;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** The dialog's footer, for example a link to buy. React: actions prop, Vue: #actions slot, Svelte: actions snippet, Jinja: HTML. */
  actions?: Snippet;
};
/** A small button that opens a picture large in a Dialog; on a phone the picture keeps a readable width and scrolls in its own region. */
export const ImageViewer: Component<ImageViewerProps, {}, "">;

export type KbdProps = Omit<SvelteHTMLElements["kbd"], "shortcut" | "apple" | "children"> & {
  /** Written with Mod (Command on Apple platforms, Ctrl elsewhere), Ctrl, Alt, Shift and a key: "Mod+Shift+K". */
  shortcut: string;
  /** Format for Apple platforms. Detected in the browser when left out; pass it when the page is rendered on a server, which cannot see the platform, or the text changes on hydration. */
  apple?: boolean;
};
/** A keyboard shortcut in running text, each key a compact keycap with the platform's sign (⌘ K on a Mac, Ctrl Shift K elsewhere), read out in words. */
export const Kbd: Component<KbdProps, {}, "">;

export type LineChartPoint = { label: string; value: number };
export type LineChartProps = Omit<SvelteHTMLElements["figure"], "title" | "summary" | "points" | "min" | "max" | "unit" | "labelHeader" | "valueHeader" | "dataLabel" | "children"> & {
  /** What is measured, with the unit if there is one. */
  title: string;
  /** What the line shows. Required: screen readers get the summary and the table, not the picture. */
  summary: string;
  /** The points in time order. */
  points: readonly LineChartPoint[];
  /** Bottom of the range; the lowest value when left out. Set 0 when the distance from zero matters. */
  min?: number;
  /** Top of the range; the highest value when left out. */
  max?: number;
  /** Written after the values in the range and the table. */
  unit?: string;
  /** Header of the label column in the table. */
  labelHeader?: string;
  /** Header of the value column. */
  valueHeader?: string;
  /** The text that opens the table. */
  dataLabel?: string;
};
/** One line over time, with its range and its first and last label written at the edges, a summary in words, and the values in a table behind "Show data". Its points can be picked one at a time, with a tooltip that gives the label and the exact value. */
export const LineChart: Component<LineChartProps, {}, "">;

export type ListGroupProps = Omit<SvelteHTMLElements["section"], "title" | "count" | "level" | "moreHref" | "moreLabel" | "children"> & {
  /** Name of the group. */
  title: string;
  /** Number of items in the whole group, not only the shown ones. */
  count?: number;
  /** Heading level, to fit the page outline. */
  level?: 2 | 3 | 4;
  /** Where all items are; shows the link. */
  moreHref?: string;
  /** Text of the link; the count is added. */
  moreLabel?: string;
  /** The rows: ListRow elements. */
  children?: Snippet;
};
/** A heading with the number of items, the rows under it, and a link to all of them when only some are shown. */
export const ListGroup: Component<ListGroupProps, {}, "">;

export type ListRowProps = Omit<SvelteHTMLElements["li"], "state" | "stateLabel" | "title" | "href" | "source" | "progress" | "progressLabel" | "error" | "hint" | "iconStart" | "iconEnd" | "children"> & {
  /** Look of the state word. */
  state?: "neutral" | "running" | "failed" | "ok";
  /** The state in words: "Waiting", "Running", "Failed", "Done". */
  stateLabel: string;
  /** Name of the item. */
  title: string;
  /** Makes the title a link. */
  href?: string;
  /** Where the item comes from. */
  source?: string;
  /** 0 to 100; null while the amount is unknown; leave out for no bar. */
  progress?: number | null;
  /** The progress bar's name; {title} is the row's title. */
  progressLabel?: string;
  /** What went wrong. */
  error?: string;
  /** What to do next. */
  hint?: string;
  /** An icon before the label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** Actions, usually small Buttons. */
  children?: Snippet;
};
/** One item of a queue-like list: its state as a word, the title, where it comes from, progress while it runs, an error and a hint, and its actions. */
export const ListRow: Component<ListRowProps, {}, "">;

export type ListSummaryItem = { count: number; label: string };
export type ListSummaryProps = Omit<SvelteHTMLElements["p"], "items" | "note" | "children"> & {
  /** Counts in reading order. */
  items?: readonly ListSummaryItem[];
  /** A remark at the end. */
  note?: string;
};
/** One line of counts for a whole list, with an optional note such as the time left. */
export const ListSummary: Component<ListSummaryProps, {}, "">;

export type LoadMoreProps = Omit<SvelteHTMLElements["div"], "shown" | "total" | "step" | "loading" | "done" | "texts" | "iconStart" | "iconEnd" | "onmore" | "children"> & {
  /** Items shown so far. */
  shown?: number;
  /** All items, if the server knows (offset). Leave out for a cursor. */
  total?: number;
  /** Batch size, named on the button. */
  step?: number;
  /** The next batch is on its way. */
  loading?: boolean;
  /** No more items (a cursor came back empty). */
  done?: boolean;
  /** status, statusOpen, more, end, with {shown}, {total} and {step}. */
  texts?: { status?: string; statusOpen?: string; more?: string; end?: string };
  /** An icon before the button's label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** Asks for the next batch. React: onMore, Vue: @more, Svelte: onmore. */
  onmore?: () => void;
};
/** How many items are shown, and a button for the next batch. Works with or without a known total. */
export const LoadMore: Component<LoadMoreProps, {}, "">;

export type MarkProps = Omit<SvelteHTMLElements["mark"], "children"> & {
  /** The marked text. */
  children?: Snippet;
};
/** The highlighter. Marks the one thing on a screen a reader must not miss. */
export const Mark: Component<MarkProps, {}, "">;

export type MenuItem = ({ value: string; label: string; shortcut?: string; danger?: boolean; disabled?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet } | { separator: true } | { group: string; items: readonly { value: string; label: string; shortcut?: string; danger?: boolean; disabled?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet }[] });
export type MenuProps = Omit<SvelteHTMLElements["div"], "id" | "label" | "items" | "variant" | "context" | "apple" | "iconStart" | "iconEnd" | "children" | "onselect"> & {
  /** Required; the list's id, which the button points at. */
  id: string;
  /** The button's text and the menu's accessible name. */
  label: string;
  /** { value, label, shortcut?, danger?, disabled?, iconStart?, iconEnd? }, { separator: true } or { group: "Label", items: [...] }. shortcut is written with Mod; a disabled item stays visible, greyed, and is skipped. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  items?: readonly MenuItem[];
  /** The button's variant. */
  variant?: string;
  /** A context menu on the children instead of a button. */
  context?: boolean;
  /** Mac signs for shortcuts; in the browser it is detected, on the server say it. */
  apple?: boolean;
  /** An icon before the button's label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the button's label, for example chevron-down. */
  iconEnd?: string | Snippet;
  /** Context menu only: the area it opens on. */
  children?: Snippet;
  /** An item was picked; gets its value. React: onSelect, Vue: @select, Svelte: onselect, joinery.js: joinery:select. */
  onselect?: (value: string) => void;
};
/** A button that opens a list of actions (APG menu button) with groups, separators, shortcuts and destructive items; the same list as a context menu on a right click or a long press. */
export const Menu: Component<MenuProps, {}, "">;

export type NavRailItem = { href: string; label: string; icon?: string | Snippet; current?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type NavRailProps = Omit<SvelteHTMLElements["nav"], "label" | "items" | "children"> & {
  /** Names the navigation, e.g. "Main". */
  label: string;
  /** Destinations. iconStart and iconEnd are icons before and after the label: a name, or your own element. icon sits above the label. */
  items: readonly NavRailItem[];
};
/** A narrow vertical column of three to seven top-level destinations, each with a visible label. */
export const NavRail: Component<NavRailProps, {}, "">;

export type NumberFieldProps = Omit<SvelteHTMLElements["input"], "id" | "label" | "hint" | "error" | "value" | "min" | "max" | "step" | "unit" | "width" | "decreaseLabel" | "increaseLabel" | "onchange" | "children"> & {
  /** Required. Ties label, unit, hint, error and the buttons to the input. */
  id: string;
  /** Visible label; also completes the buttons' names. */
  label: string;
  /** Optional help below the field. */
  hint?: string;
  /** Optional error. Says what to do, not only what is wrong. */
  error?: string;
  /** The number; empty when not set, and null after the field is cleared. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: number | null;
  /** Lowest value; the − button stops here. */
  min?: number;
  /** Highest value; the + button stops here. */
  max?: number;
  /** Step of the buttons and arrow keys, counted from min (or 0). */
  step?: number;
  /** Optional unit in the frame after the input ("kg", "min"), read with it as its description. */
  unit?: string;
  /** Width of the input, as in TextField. */
  width?: "xs" | "s" | "m" | "full";
  /** Name of the − button; {label} is replaced by the label. */
  decreaseLabel?: string;
  /** Name of the + button; {label} is replaced by the label. */
  increaseLabel?: string;
  /** The value changed by typing or a button; carries the number or null. React: onChange, Vue: update:modelValue, Svelte: onchange, vanilla: joinery:change. */
  onchange?: (value: number | null) => void;
};
/** A labelled number input between − and + buttons, with min, max, step and an optional unit in the frame. */
export const NumberField: Component<NumberFieldProps, {}, "value">;

export type PaginationProps = Omit<SvelteHTMLElements["nav"], "page" | "count" | "href" | "around" | "texts" | "iconStart" | "iconEnd" | "onchange" | "children"> & {
  /** The current page. */
  page?: number;
  /** Number of pages. */
  count?: number;
  /** URL template, e.g. "?page={page}". Without it the pages are buttons. */
  href?: string;
  /** Pages shown on each side of the current one. */
  around?: number;
  /** label, previous, next, page ("Page {page}"), gap ("more pages", the hidden words for a … between pages). */
  texts?: { label?: string; previous?: string; next?: string; page?: string; gap?: string };
  /** An icon before "Previous": the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after "Next". */
  iconEnd?: string | Snippet;
  /** Buttons only: the page number. React: onChange, Vue: @change, Svelte: onchange. */
  onchange?: (value: number) => void;
};
/** Previous, numbered pages with gaps, next. Links when pages have URLs, buttons otherwise. */
export const Pagination: Component<PaginationProps, {}, "">;

export type PasswordFieldProps = Omit<SvelteHTMLElements["input"], "id" | "label" | "hint" | "error" | "autocomplete" | "width" | "texts" | "value" | "ontoggle" | "children"> & {
  /** Required. Ties label, hint, error and the toggle to the input. */
  id: string;
  /** Visible label, such as "Password" or "New password". */
  label: string;
  /** Optional help below the field, such as the password rules. */
  hint?: string;
  /** Optional error. Says what to do, not only what is wrong. */
  error?: string;
  /** current-password to sign in, new-password when choosing one: password managers fill or suggest. */
  autocomplete?: "current-password" | "new-password";
  /** Width, as in TextField. */
  width?: "xs" | "s" | "m" | "full";
  /** Overrides the toggle's texts and the status (defaults in PASSWORD_TEXTS). */
  texts?: { show?: string; hide?: string; showName?: string; hideName?: string; shown?: string; hidden?: string };
  /** The password. React: value + onChange, Vue: v-model, Svelte: bind:value. Jinja never writes it into the page. */
  value?: string;
  /** The password was shown (true) or hidden (false). React: onToggle, Vue: toggle, Svelte: ontoggle, vanilla: joinery:toggle. */
  ontoggle?: (value: boolean) => void;
};
/** A labelled password input with a Show / Hide button that reveals the password as plain text and back. */
export const PasswordField: Component<PasswordFieldProps, {}, "value">;

export type PopoverProps = Omit<SvelteHTMLElements["div"], "id" | "label" | "open" | "variant" | "iconStart" | "iconEnd" | "children" | "onclose"> & {
  /** Required; the button points at it with popovertarget. */
  id: string;
  /** The button's text. */
  label: string;
  /** Lets the app open and close it; the button and light dismiss work without it. */
  open?: boolean;
  /** The button's variant. */
  variant?: string;
  /** An icon before the button's label: the name of an icon (see Icon), or your own element (React element, Vue component or slot, Svelte snippet, Jinja Markup). Decoration: the label stays the name. */
  iconStart?: string | Snippet;
  /** The same after the label. */
  iconEnd?: string | Snippet;
  /** The panel's content. */
  children?: Snippet;
  /** Whenever it closes: Escape, a click beside it, the button, or the app. React: onClose, Vue: @close, Svelte: onclose. */
  onclose?: () => void;
};
/** A button and a non-modal layer on the native Popover API. The page stays usable; Escape or a click beside it closes it. */
export const Popover: Component<PopoverProps, {}, "">;

export type ProgressLineProps = Omit<SvelteHTMLElements["div"], "label" | "value" | "children"> & {
  /** Accessible name, e.g. "Queue". */
  label: string;
  /** 0 to 100. Leave out while unknown. */
  value?: number;
};
/** A thin bar for progress. With a value it fills; without one it runs. */
export const ProgressLine: Component<ProgressLineProps, {}, "">;

export type RadioGroupOption<V extends string = string> = { value: V; label: string };
export type RadioGroupProps<V extends string = string> = Omit<SvelteHTMLElements["fieldset"], "id" | "label" | "options" | "value" | "hint" | "error" | "required" | "onchange" | "children"> & {
  /** Required. The radios' name and the first radio's id; the others get id-value. Ties hint and error to the group. Option values become part of ids: keep them id-safe. No option may have the value "hint" or "error": those ids belong to the hint and the error. */
  id: string;
  /** The legend: the question, e.g. "Delivery". */
  label: string;
  /** The choices, in a sensible order (not alphabetical by default). */
  options: readonly RadioGroupOption<V>[];
  /** The checked option; none for a question that needs an active answer. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: V;
  /** Optional help under the legend. */
  hint?: string;
  /** Error text. Says what to choose, e.g. "Choose how you want it delivered". */
  error?: string;
  /** Sets required on every radio: a fieldset cannot be required, a radio group can. */
  required?: boolean;
  /** With the chosen value. React: onChange, Vue: update:modelValue, Svelte: onchange. */
  onchange?: (value: NoInfer<V>) => void;
};
/** A fieldset with a legend and native radio buttons: one choice out of a few, sent with a form. */
export const RadioGroup: {
  new <V extends string = string>(options: ComponentConstructorOptions<RadioGroupProps<V>>): SvelteComponent<RadioGroupProps<V>> & { $$bindings?: "value" };
  <V extends string = string>(internal: unknown, props: RadioGroupProps<V>): {};
  z_$$bindings?: "value";
};

export type RangeSliderProps<V extends number | readonly [number, number] = number | readonly [number, number]> = Omit<SvelteHTMLElements["fieldset"], "label" | "value" | "min" | "max" | "step" | "lowLabel" | "highLabel" | "format" | "toText" | "onchange" | "children"> & {
  /** Name of the control, shown as the legend. */
  label: string;
  /** One thumb, or low and high. React: value + onChange; Vue: v-model; Svelte: bind:value. */
  value?: V;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Step for arrows and dragging. */
  step?: number;
  /** Name of the low thumb. */
  lowLabel?: string;
  /** Name of the high thumb. */
  highLabel?: string;
  /** How a value reads, e.g. "{value} €"; shown below and used as aria-valuetext. */
  format?: string;
  /** Joins low and high in the values line. */
  toText?: string;
  /** A thumb moved; carries the new value in the shape of value. React: onChange, Vue: update:modelValue, Svelte: onchange, vanilla: joinery:change. */
  onchange?: (value: V extends readonly unknown[] ? [number, number] : number) => void;
};
/** Pick a rough value or a from-to range on one track: native range inputs, two thumbs that cannot pass each other, the values written out below. */
export const RangeSlider: {
  new <V extends number | readonly [number, number] = number>(options: ComponentConstructorOptions<RangeSliderProps<V>>): SvelteComponent<RangeSliderProps<V>> & { $$bindings?: "value" };
  <V extends number | readonly [number, number] = number>(internal: unknown, props: RangeSliderProps<V>): {};
  z_$$bindings?: "value";
};

export type RatingProps = Omit<SvelteHTMLElements["fieldset"], "id" | "label" | "value" | "max" | "readOnly" | "text" | "onchange" | "children"> & {
  /** The radios' name and the first radio's id (for a label or error summary link). */
  id?: string;
  /** The question, shown as the legend. */
  label?: string;
  /** The chosen number; in the display it may have decimals. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: number;
  /** How many stars. */
  max?: number;
  /** Shows the rating instead of asking for one. */
  readOnly?: boolean;
  /** The words the display is read as, with {value} and {max}. */
  text?: string;
  /** With the chosen number. React: onChange, Vue: update:modelValue, Svelte: onchange (or bind:value), joinery.js: joinery:change. */
  onchange?: (value: number) => void;
};
/** Stars to give a rating, as a group of radios with a number under each star, or a row of stars that shows one and is read as "4 of 5". */
export const Rating: Component<RatingProps, {}, "value">;

export type ScrollRowProps = Omit<SvelteHTMLElements["div"], "id" | "title" | "items" | "level" | "prevLabel" | "nextLabel" | "countText" | "countOneText" | "children"> & {
  /** Required; the title id is derived from it. */
  id: string;
  /** The heading; names the region and the buttons. */
  title: string;
  /** Each item as the props of a Card; its title is one heading level below the row's. */
  items?: readonly CardProps[];
  /** Heading level of the title. */
  level?: number;
  /** Before the title in the name of the first button. */
  prevLabel?: string;
  /** Before the title in the name of the second button. */
  nextLabel?: string;
  /** The count with {from}, {to} and {total}. */
  countText?: string;
  /** The count while one item is in view. */
  countOneText?: string;
  /** <li> elements instead of items: for cards with actions, or other content. */
  children?: Snippet;
};
/** A titled row of cards that scrolls sideways and snaps, with two buttons and a count when not all of them fit. */
export const ScrollRow: Component<ScrollRowProps, {}, "">;

export type SegmentedControlOption<V extends string | number = string | number> = { value: V; label: string; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type SegmentedControlProps<V extends string | number = string | number> = Omit<SvelteHTMLElements["div"], "label" | "options" | "value" | "onchange" | "children"> & {
  /** Names the group for screen readers, e.g. "Theme". */
  label: string;
  /** The choices. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  options: readonly SegmentedControlOption<V>[];
  /** The pressed option. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: V;
  /** With the new value. React: onChange, Vue: update:modelValue, Svelte: onchange. */
  onchange?: (value: NoInfer<V>) => void;
};
/** Two to five mutually exclusive options, all visible, one pressed. */
export const SegmentedControl: {
  new <V extends string | number = string | number>(options: ComponentConstructorOptions<SegmentedControlProps<V>>): SvelteComponent<SegmentedControlProps<V>> & { $$bindings?: "value" };
  <V extends string | number = string | number>(internal: unknown, props: SegmentedControlProps<V>): {};
  z_$$bindings?: "value";
};

export type SelectOption<V extends string = string> = { value: V; label: string };
export type SelectProps<V extends string = string> = Omit<SvelteHTMLElements["select"], "id" | "label" | "options" | "value" | "hint" | "error" | "width" | "onchange" | "children"> & {
  /** Required; ties label, hint and error to the control. */
  id: string;
  /** Visible label. */
  label: string;
  /** The choices, in the order shown. */
  options: readonly SelectOption<V>[];
  /** The chosen value. React: value + onChange(value), Vue: v-model, Svelte: bind:value. */
  value?: V;
  /** Help below the control. */
  hint?: string;
  /** Error below the control. */
  error?: string;
  /** Width that hints at the expected input: xs about 5 characters (CVC, postcode), s about 10 (date, phone), m about 20 (city, name). Set in ch, never wider than the field. */
  width?: "xs" | "s" | "m" | "full";
  /** The new value. React: onChange(value), Vue: update:modelValue, Svelte: onchange(value). */
  onchange?: (value: NoInfer<V>) => void;
};
/** A native <select> with a visible label, hint and error, in the TextField frame. */
export const Select: {
  new <V extends string = string>(options: ComponentConstructorOptions<SelectProps<V>>): SvelteComponent<SelectProps<V>> & { $$bindings?: "value" };
  <V extends string = string>(internal: unknown, props: SelectProps<V>): {};
  z_$$bindings?: "value";
};

export type SeparatorProps = Omit<SvelteHTMLElements["div"], "decorative" | "vertical" | "children"> & {
  /** Only for the eye: role=none, so screen readers do not announce it. false: role=separator, announced between the groups. */
  decorative?: boolean;
  /** Upright, for a row of controls. */
  vertical?: boolean;
};
/** A thin line between groups: decorative by default, a real separator when it divides groups that belong together, as in a toolbar or menu. */
export const Separator: Component<SeparatorProps, {}, "">;

export type SkeletonProps = Omit<SvelteHTMLElements["div"], "lines" | "media" | "label" | "children"> & {
  /** Number of text lines. */
  lines?: number;
  /** A block for an image above the lines. */
  media?: boolean;
  /** Hidden words for whoever reaches the skeleton with a screen reader ("Loading videos"). They are a status, but a status that appears together with its text is often not announced: for that, keep a StatusMessage outside the loading region and set its text. */
  label?: string;
};
/** Static grey blocks in the shape of the content to come, for the first load of a page or list whose layout is known. */
export const Skeleton: Component<SkeletonProps, {}, "">;

export type SkipLinkProps = Omit<SvelteHTMLElements["a"], "target" | "label" | "children"> & {
  /** Id of the main content, without #. The target should take focus (tabindex=-1 on <main>). */
  target?: string;
  /** The visible text once focused. */
  label?: string;
};
/** The first link on a page: hidden until a keyboard reaches it, then it jumps past the header to the main content. */
export const SkipLink: Component<SkipLinkProps, {}, "">;

export type SparklineProps = Omit<SvelteHTMLElements["span"], "values" | "label" | "children"> & {
  /** The numbers in time order. */
  values: readonly number[];
  /** The trend in words: "Rising from 12 to 26 over six weeks". */
  label: string;
};
/** A word-sized line beside a number that shows the trend and nothing else; its label says the trend in words. */
export const Sparkline: Component<SparklineProps, {}, "">;

export type SplitPanelsProps = Omit<SvelteHTMLElements["div"], "id" | "label" | "start" | "end" | "value" | "min" | "max" | "step" | "onchange" | "children"> & {
  /** Prefixes the pane ids (<id>-start and <id>-end). */
  id: string;
  /** Names the separator, e.g. "Resize the list". */
  label: string;
  /** The first pane's content (Jinja: HTML). */
  start?: Snippet;
  /** The second pane's content (Jinja: HTML). */
  end?: Snippet;
  /** The first pane's share in percent at the start. */
  value?: number;
  /** The smallest share. */
  min?: number;
  /** The largest share. */
  max?: number;
  /** How far an arrow key or a tap on an arrow moves the separator, in percent. */
  step?: number;
  /** With the new share in percent. React: onChange, Vue: @change, Svelte: onchange, joinery.js: joinery:change. */
  onchange?: (value: number) => void;
};
/** Two panes side by side with a separator people move with the pointer or the arrow keys; below 40rem they stack. */
export const SplitPanels: Component<SplitPanelsProps, {}, "">;

export type StatTileProps = Omit<SvelteHTMLElements["div"], "label" | "value" | "compare" | "flag" | "flagLabel" | "children"> & {
  /** What is counted. */
  label: string;
  /** Formatted number. */
  value: string | number;
  /** Required: the comparison. */
  compare: string;
  /** Marks the one tile that needs attention: a line for the eye and flagLabel for screen readers. */
  flag?: boolean;
  /** What a flagged tile says to screen readers, after the comparison (WCAG 1.3.1: the flag is not only a line). */
  flagLabel?: string;
};
/** One number with its label and a comparison, without a box around it. Only the outlier is flagged. */
export const StatTile: Component<StatTileProps, {}, "">;

export type StatusMessageProps = Omit<SvelteHTMLElements["p"], "tone" | "children"> & {
  /** error makes it an alert, read at once. */
  tone?: "info" | "ok" | "error";
  /** The message; empty until there is one. */
  children?: Snippet;
};
/** A line next to what it is about, announced when its text changes: a result, or an error that needs action. */
export const StatusMessage: Component<StatusMessageProps, {}, "">;

export type StatusTagProps = Omit<SvelteHTMLElements["span"], "state" | "children"> & {
  /** Sets the color and, for running, the dot. */
  state?: "neutral" | "running" | "failed" | "ok";
  /** The state word. Always present. */
  children?: Snippet;
};
/** A short state word in a thin frame: queued, running, failed, done. */
export const StatusTag: Component<StatusTagProps, {}, "">;

export type StepperStep = { label: string; href?: string; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type StepperProps = Omit<SvelteHTMLElements["div"], "steps" | "current" | "label" | "countText" | "doneLabel" | "children"> & {
  /** The steps in order. href makes a done step a link back. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  steps?: readonly StepperStep[];
  /** 0-based index of the current step. */
  current?: number;
  /** Name of the list. */
  label?: string;
  /** The count line; {n} and {total} are filled in, the current step's name follows. */
  countText?: string;
  /** Read after the name of each done step. */
  doneLabel?: string;
};
/** The steps of a wizard and where you are: a count line in words, then the steps in order, done ones checked, the current one marked. */
export const Stepper: Component<StepperProps, {}, "">;

export type TableColumn = { key: string; label: string; numeric?: boolean; sortable?: boolean };
export type TableProps = Omit<SvelteHTMLElements["div"], "id" | "caption" | "columns" | "rows" | "rowHeader" | "sort" | "density" | "stack" | "stickyHeader" | "stickyColumn" | "rowHref" | "current" | "onsort" | "onopen" | "children"> & {
  /** Id of the table; the caption gets <id>-caption and names the region. */
  id: string;
  /** Visible name of the table. */
  caption: string;
  /** The columns in order. numeric aligns and sorts as numbers. */
  columns: readonly TableColumn[];
  /** One object per row, keyed by column key. Values are shown as text. */
  rows: readonly object[];
  /** Key of the column whose cell heads each row. */
  rowHeader?: string;
  /** Sort to start with; direction "ascending" or "descending". Rows are rendered in that order, also on the server. */
  sort?: { key: string; direction: "ascending" | "descending" };
  /** Cell padding only: compact for long lists people scan, comfortable for few rows read closely. Sort buttons never go below the minimum target size. */
  density?: "compact" | "default" | "comfortable";
  /** Below 40rem of its own width, each row becomes a card: the row header as title, every other cell as column name and value. The table roles are written out (role=table, row, cell), so screen readers keep the column names. */
  stack?: boolean;
  /** The column names stay in view: the region is at most 70 % of the window high and scrolls down inside. For tables longer than that. Rows shown as cards (stack) don't need it. */
  stickyHeader?: boolean;
  /** The row names stay in view while the table scrolls sideways. The row header has to be the first column; long names wrap. */
  stickyColumn?: boolean;
  /** Key of the field with the address of a row, such as "href". The row header becomes a link to it; a row without an address, or with an unsafe one, stays text. Give rows an id when their address can change, so the focus stays with the row. */
  rowHref?: string;
  /** The address of the row that is open beside the table; that row is marked. */
  current?: string;
  /** After a header was pressed, with { key, direction }. React: onSort, Vue: @sort, Svelte: onsort. */
  onsort?: (value: { key: string; direction: "ascending" | "descending" }) => void;
  /** A plain press on a row's link, with the row's address: show the row here, for example in a Drawer. With this handler the page stays; Ctrl or Cmd and a press still open a new tab. React: onOpen, Vue: @open, Svelte: onopen, joinery.js: joinery:open, whose preventDefault() keeps the page. */
  onopen?: (value: string) => void;
};
/** A real table for data people compare across rows: caption, header cells with scope, numbers right-aligned in tabular figures, optional sorting from the header, and a scrolling region on narrow screens. */
export const Table: Component<TableProps, {}, "">;

export type TabsTab<V extends string = string> = { value: V; label: string; content?: string; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type TabsProps<V extends string = string> = Omit<SvelteHTMLElements["div"], "id" | "label" | "tabs" | "value" | "activation" | "panel" | "onchange" | "children"> & {
  /** Required. Prefixes the ids: id-tab-value and id-panel-value. */
  id: string;
  /** Names the tab list for screen readers, e.g. "Account". */
  label: string;
  /** The tabs. content is the panel's text; panel renders richer content. Values become part of ids: keep them id-safe (letters, digits, dashes). iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  tabs: readonly TabsTab<V>[];
  /** The selected tab; the first one when left out or not among the tabs. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: V;
  /** automatic: the arrow keys select as they move. manual: they only move focus, Enter or Space selects; for panels that are slow to show. */
  activation?: "automatic" | "manual";
  /** Optional, renders a panel from its tab. React: a function prop, Vue: the scoped slot panel ({ tab }), Svelte: a snippet, Jinja: a macro that takes the tab. */
  panel?: Snippet<[TabsTab<V>]>;
  /** With the value of the newly selected tab. React: onChange, Vue: update:modelValue, Svelte: onchange. */
  onchange?: (value: NoInfer<V>) => void;
};
/** Panels of one page under a row of tabs; one panel is shown, the others wait in place. */
export const Tabs: {
  new <V extends string = string>(options: ComponentConstructorOptions<TabsProps<V>>): SvelteComponent<TabsProps<V>> & { $$bindings?: "value" };
  <V extends string = string>(internal: unknown, props: TabsProps<V>): {};
  z_$$bindings?: "value";
};

export type TextFieldProps<M extends boolean = boolean> = (M extends true ? Omit<SvelteHTMLElements["textarea"], "id" | "label" | "hint" | "error" | "multiline" | "width" | "prefix" | "suffix" | "clearLabel" | "value" | "children"> : Omit<SvelteHTMLElements["input"], "id" | "label" | "hint" | "error" | "multiline" | "width" | "prefix" | "suffix" | "clearLabel" | "value" | "children">) & {
  /** Required. Ties label, hint and error to the control and is stable across server and client. */
  id: string;
  /** Visible label. */
  label: string;
  /** Optional help below the control. */
  hint?: string;
  /** Optional error. Says what to do, not only what is wrong. */
  error?: string;
  /** Renders a textarea. */
  multiline?: M;
  /** Width that hints at the expected input: xs about 5 characters (CVC, postcode), s about 10 (date, phone), m about 20 (city, name). Set in ch, never wider than the field. */
  width?: "xs" | "s" | "m" | "full";
  /** Optional text in the frame before the input, such as "€" or "https://". Read with the input as its description. Not with multiline. */
  prefix?: string;
  /** Optional text in the frame after the input, such as "kg" or "%". Read with the input as its description. Not with multiline. */
  suffix?: string;
  /** Optional name of a clear button in the frame, such as "Clear {label}" ({label} is replaced). Shown while there is text; empties the field as typing would and puts focus back. Not with multiline. */
  clearLabel?: string;
  /** React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: string;
};
/** A labelled input or textarea with an optional hint and error below. */
export const TextField: {
  new <M extends boolean = false>(options: ComponentConstructorOptions<TextFieldProps<M>>): SvelteComponent<TextFieldProps<M>> & { $$bindings?: "value" };
  <M extends boolean = false>(internal: unknown, props: TextFieldProps<M>): {};
  z_$$bindings?: "value";
};

export type ThemeSwitchTheme = { value: string; label: string };
export type ThemeSwitchProps = Omit<SvelteHTMLElements["div"], "themes" | "labels" | "storageKey" | "onchange" | "children"> & {
  /** The themes, the first is the default. Default: every built-in theme (THEMES, generated from tokens/themes/). With one theme the theme choice is not shown. */
  themes?: readonly ThemeSwitchTheme[];
  /** The visible words, for other languages. Defaults: Color mode, Light, Dark, System, Theme. */
  labels?: { scheme?: string; light?: string; dark?: string; system?: string; theme?: string };
  /** The localStorage key. Default joinery-theme; theme-boot.js reads the same key (data-key on its script tag). */
  storageKey?: string;
  /** With { theme, scheme } after each pick. React: onChange, Vue: change, Svelte: onchange. */
  onchange?: (value: { theme: string; scheme: "light" | "dark" | "system" }) => void;
};
/** Light, dark or the system's setting, and the theme: applied to the page at once and remembered. */
export const ThemeSwitch: Component<ThemeSwitchProps, {}, "">;

export type TimelineLane = { label: string; tone?: "plain" | "marker"; events: readonly { start: number; end: number; text: string }[] };
export type TimelineProps = Omit<SvelteHTMLElements["section"], "label" | "duration" | "lanes" | "rangeLabel" | "onseek" | "children"> & {
  /** Name of the whole timeline, e.g. "Said and shown". */
  label: string;
  /** Length of the axis in seconds. */
  duration: number;
  /** The lanes from top to bottom; times in seconds. Events may come in any order. */
  lanes?: readonly TimelineLane[];
  /** How each event's span is worded for screen readers; {start} and {end} are the times. */
  rangeLabel?: string;
  /** An event's button was activated; carries its start in seconds. React: onSeek, Vue: @seek, Svelte: onseek, vanilla: joinery:seek. */
  onseek?: (value: number) => void;
};
/** Parallel lanes on one time axis, for example what a video says and what it only shows. Every event is a button that jumps to its start; overlapping events stack. */
export const Timeline: Component<TimelineProps, {}, "">;

export type ToastStackToast = { id: string; message: string };
export type ToastStackProps = Omit<SvelteHTMLElements["div"], "toasts" | "max" | "duration" | "dismissLabel" | "onexpire" | "children"> & {
  /** The app's list, oldest first. React: toasts + onExpire, Vue: toasts + expire, Svelte: toasts + onexpire. */
  toasts?: readonly ToastStackToast[];
  /** How many show at once; later ones wait. */
  max?: number;
  /** Milliseconds each toast stays once shown, paused while the pointer or focus is on it. 0 means no time limit: it stays until Dismiss is pressed. */
  duration?: number;
  /** The closing button with duration 0. */
  dismissLabel?: string;
  /** A toast's time is up or Dismiss was pressed; carries its id. Take it out of toasts. React: onExpire, Vue: expire, Svelte: onexpire, vanilla: joinery:expire (enhance.js removes it itself). In the frameworks the toast stays until the app takes it out of toasts. */
  onexpire?: (value: string) => void;
};
/** Several short confirmations at once: at most three shown, the rest waiting, each with its own countdown. */
export const ToastStack: Component<ToastStackProps, {}, "">;

export type ToastProps = Omit<SvelteHTMLElements["div"], "open" | "message" | "duration" | "dismissLabel" | "onexpire" | "children"> & {
  /** Shows the box and starts the countdown. */
  open?: boolean;
  /** What happened, in a few words. */
  message: string;
  /** Milliseconds until it goes; paused while the pointer rests on it or the page is hidden. 0 means no time limit: it stays until Dismiss is pressed. */
  duration?: number;
  /** The closing button with duration 0. */
  dismissLabel?: string;
  /** The time is up or Dismiss was pressed; set open to false. React: onExpire, Vue: @expire, Svelte: onexpire. */
  onexpire?: () => void;
};
/** A short confirmation that needs no answer ("Copied", "Saved"): the UndoToast's box without Undo. */
export const Toast: Component<ToastProps, {}, "">;

export type ToggleGroupItem<V extends string = string> = ({ value: V; label: string; iconStart?: string | Snippet; iconEnd?: string | Snippet } | { separator: true });
export type ToggleGroupProps<V extends string = string> = Omit<SvelteHTMLElements["div"], "label" | "items" | "value" | "onchange" | "children"> & {
  /** Names the toolbar for screen readers, e.g. "Text style". */
  label: string;
  /** The buttons in order; { separator: true } splits them into groups. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  items: readonly ToggleGroupItem<V>[];
  /** The pressed buttons. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: readonly V[];
  /** With the new array of pressed values, in the order of the buttons. React: onChange, Vue: update:modelValue, Svelte: onchange. */
  onchange?: (value: NoInfer<V>[]) => void;
};
/** A toolbar of toggle buttons that are each on or off, like Bold, Italic and Underline. One Tab stop; the arrow keys move between the buttons. */
export const ToggleGroup: {
  new <V extends string = string>(options: ComponentConstructorOptions<ToggleGroupProps<V>>): SvelteComponent<ToggleGroupProps<V>> & { $$bindings?: "value" };
  <V extends string = string>(internal: unknown, props: ToggleGroupProps<V>): {};
  z_$$bindings?: "value";
};

export type ToggleSwitchProps = Omit<SvelteHTMLElements["button"], "label" | "checked" | "disabled" | "onchange" | "children"> & {
  /** What is on. */
  label: string;
  /** React and Svelte: checked (bindable in Svelte). Vue: v-model. */
  checked?: boolean;
  /** aria-disabled: stays focusable so the reason can be read. */
  disabled?: boolean;
  /** With the new boolean. React: onChange, Vue: update:modelValue, Svelte: onchange. */
  onchange?: (value: boolean) => void;
};
/** An on/off switch for a setting that applies at once. The label says what is on. */
export const ToggleSwitch: Component<ToggleSwitchProps, {}, "checked">;

export type TooltipProps = Omit<SvelteHTMLElements["span"], "id" | "text" | "shortcut" | "apple" | "delay" | "skip" | "children"> & {
  /** Required; the bubble's id, set as the trigger's aria-describedby. */
  id: string;
  /** The label. A few words. */
  text: string;
  /** Optional, written with Mod, e.g. "Mod+C". */
  shortcut?: string;
  /** Format the shortcut for Apple platforms. Detected when left out. */
  apple?: boolean;
  /** Milliseconds before the first tooltip on hover. */
  delay?: number;
  /** Milliseconds after one closes in which the next comes without delay and animation. */
  skip?: number;
  /** The trigger: one button or link. */
  children?: Snippet;
};
/** A short label above its trigger, with the shortcut if there is one. The first waits, the following ones come at once. */
export const Tooltip: Component<TooltipProps, {}, "">;

export type TreeViewItem<V extends string = string> = { value: V; label: string; children?: readonly TreeViewItem<V>[]; expanded?: boolean; iconStart?: string | Snippet; iconEnd?: string | Snippet };
export type TreeViewProps<V extends string = string> = Omit<SvelteHTMLElements["ul"], "id" | "label" | "items" | "value" | "density" | "onchange" | "ontoggle" | "children"> & {
  /** Prefixes the item ids (<id>-<value>). */
  id: string;
  /** Names the tree, e.g. "Folders". */
  label: string;
  /** The items; values become part of ids, so keep them id-safe. expanded starts an item open. iconStart and iconEnd are icons before and after the label: a name, or your own element. */
  items: readonly TreeViewItem<V>[];
  /** The selected item. React: value + onChange, Vue: v-model, Svelte: bind:value. */
  value?: V;
  /** compact: rows at the minimum target of 24px instead of 44px with a mouse (touch keeps 44px), a smaller step per level and smaller text, for file trees and sidebars with many items. The keys and signals stay the same. */
  density?: "default" | "compact";
  /** With the newly selected value. React: onChange, Vue: update:modelValue, Svelte: onchange (or bind:value), joinery.js: joinery:change. */
  onchange?: (value: NoInfer<V>) => void;
  /** An item opened or closed, with { value, open }. React: onToggle, Vue: @toggle, Svelte: ontoggle, joinery.js: joinery:toggle. */
  ontoggle?: (value: { value: string; open: boolean }) => void;
};
/** Nested items that open and close, one of them selected, such as folders; one Tab stop and the arrow keys of a file tree. */
export const TreeView: {
  new <V extends string = string>(options: ComponentConstructorOptions<TreeViewProps<V>>): SvelteComponent<TreeViewProps<V>> & { $$bindings?: "value" };
  <V extends string = string>(internal: unknown, props: TreeViewProps<V>): {};
  z_$$bindings?: "value";
};

export type UndoToastProps = Omit<SvelteHTMLElements["div"], "open" | "message" | "undoLabel" | "duration" | "undoHint" | "dismissLabel" | "onundo" | "onexpire" | "children"> & {
  /** Shows the box and starts the window. */
  open?: boolean;
  /** What happened. */
  message: string;
  /** Button text. */
  undoLabel?: string;
  /** Milliseconds until the action is final; paused while hovered, focused or the page is hidden. 0 means no time limit: the box stays until Undo or Dismiss is pressed. */
  duration?: number;
  /** Hidden words after the message, for screen readers. */
  undoHint?: string;
  /** The closing button with duration 0. */
  dismissLabel?: string;
  /** Undo was pressed: restore the item and close. React: onUndo, Vue: undo, Svelte: onundo. */
  onundo?: () => void;
  /** The window ended or Dismiss was pressed: make the action final (empty the trash) and close. React: onExpire, Vue: expire, Svelte: onexpire. */
  onexpire?: () => void;
};
/** A short message that an action has happened, with an Undo button for a few seconds. The action is already done; Undo takes it back. */
export const UndoToast: Component<UndoToastProps, {}, "">;
