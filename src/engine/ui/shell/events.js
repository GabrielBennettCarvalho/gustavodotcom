import { view } from '../../app/navigation.js';
import { actionOf, keyOf } from '../kit/actions.js';
import '../parts/note-box.js';

// The only click and key listeners for the whole page: they find the action a screen registered (kit/actions.js) and run it
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const run = actionOf(el.dataset.act); if (run) run(el.dataset, el);
});
document.addEventListener('keydown', ev => {
  if (ev.target.matches('textarea, input, select')) return;
  const run = keyOf(view.name); if (run) run(ev);
});
