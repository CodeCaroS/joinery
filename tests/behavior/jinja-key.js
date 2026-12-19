// One key per Jinja rendering: the component and what it is rendered from (not an example's name or html).
// Shared by jinja-setup.js (Node) and mount.js (browser).
export const jinjaKey = (name, { props, text, child }) => JSON.stringify([name, props ?? {}, text ?? null, child ?? null]);
