import { screen } from './ports.js';

/* ---------- view router ---------- */
export let view = { name: 'home' };
export function go(name, extra = {}) { view = Object.assign({ name }, extra); screen.draw(); screen.top(); }
export const renderView = () => screen.draw();
export const toast = msg => screen.toast(msg);
