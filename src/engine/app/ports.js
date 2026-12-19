/* Ports: what the application needs from the outside, with no idea of who provides it. The composition root (main.js)
   plugs in the browser; a test can plug in plain objects. This is what keeps domain/ and app/ free of the page. */
const nothing = () => {};
export const storage = { read: () => null, write: nothing };
export const screen = { draw: nothing, top: nothing, toast: nothing };
export function connect(p) { Object.assign(storage, p.storage); Object.assign(screen, p.screen); }
