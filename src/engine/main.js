import { connect } from './app/ports.js';
import { initStore } from './app/store.js';
import { initTheme } from './ui/kit/theme.js';
import { drawView, scrollTop, showToast } from './ui/shell/router.js';
import { startApp } from './ui/shell/start.js';
import './ui/shell/events.js';

/* Composition root: the only file that knows every layer. It plugs the browser into the application's ports and starts. */







const browserStorage = {
  read(k) { try { return localStorage.getItem(k); } catch { return null; } },
  write(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
connect({ storage: browserStorage, screen: { draw: drawView, top: scrollTop, toast: showToast } });
initStore();
initTheme();
startApp();
