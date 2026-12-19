import { storage } from '../../app/ports.js';

// 'auto' follows the system; light and dark stay on this device only
const LS_THEME = 'estudo-ist-theme';
export let theme = 'auto';
function applyTheme() { const r = document.documentElement; if (theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', theme); }
export function initTheme() { theme = storage.read(LS_THEME) || 'auto'; applyTheme(); }
export function setTheme(t) { theme = t; storage.write(LS_THEME, t); applyTheme(); }
export const isDark = () => theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
