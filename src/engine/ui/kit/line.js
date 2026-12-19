import { esc } from './text.js';

/* The line: the one way the app shows progress (questions of a round, cards of a lesson, exam types).
   items: [{ s: state, w: weight, t: title }]. States: 'todo', 'training', 'ready', 'now', 'bad', 'skip'. */
export const line = (items, label = '', cls = '') => `<span class="line ${cls}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${items.map(x => `<i class="${x.s}"${x.w ? ` style="flex-grow:${x.w}"` : ''}${x.t ? ` title="${esc(x.t)}"` : ''}></i>`).join('')}</span>`;
// n pieces, the first k done
export const steps = (n, k, now) => Array.from({ length: n }, (_, i) => ({ s: i < k ? 'ready' : now && i === k ? 'now' : 'todo' }));
// a long count (the questions of a course) as a line of at most 20 pieces; full only when all is done
export const share = (done, total) => { const n = Math.min(20, total), k = total ? Math.round(done / total * n) : 0; return steps(n, done && !k ? 1 : k === n && done < total ? n - 1 : k); };
export const legend = () => `<div class="legend" aria-hidden="true">${[['ready', 'Pronto'], ['training', 'A treinar'], ['now', 'A seguir'], ['todo', 'Por começar']].map(([s, t]) => `<span><i class="dot ${s}"></i>${t}</span>`).join('')}</div>`;
