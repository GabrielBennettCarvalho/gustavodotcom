/* What a click does. Each screen registers its own actions with on({ name(data, element) {…} }); the shell finds
   the one named in data-act and runs it. So a screen can be added or removed without touching the others. */
const actions = new Map();
export function on(map) { for (const k of Object.keys(map)) { if (actions.has(k)) throw new Error(`action "${k}" registered twice`); actions.set(k, map[k]); } }
export const actionOf = name => actions.get(name);
// the same for the keyboard: one handler per view
const keys = new Map();
export const onKey = (viewName, fn) => { keys.set(viewName, fn); };
export const keyOf = viewName => keys.get(viewName);
