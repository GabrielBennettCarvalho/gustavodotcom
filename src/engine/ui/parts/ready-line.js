import { skillAt } from '../../app/catalog.js';
import { TOPICS } from '../../app/store.js';
import { line } from '../kit/line.js';
import { plural } from '../kit/page.js';
import { esc } from '../kit/text.js';

/* The exam types on the line, one piece each, in the order of the course. A wider piece came up in more exams (its title
   says in how many). named: with the topics written below, as on the home. */
const stateOf = (RS, x) => RS.next && x.s.id === RS.next.id ? 'now' : x.r.state;
const tipOf = x => `${x.s.label}${(x.s.seen || []).length ? `, saiu em ${plural(x.s.seen.length, 'exame', 'exames')}` : ''}`;
export function readyLine(RS, named) {
  const L = [...RS.rows].sort((a, b) => skillAt(a.s) - skillAt(b.s)), it = x => ({ s: stateOf(RS, x), w: x.w, t: tipOf(x) }), label = `${RS.ready} de ${RS.rows.length} tipos prontos`;
  if (!named) return line(L.map(it), label, 'thick');
  const by = []; L.forEach(x => { const g = by.find(y => y[0] === x.s.t); g ? g[1].push(x) : by.push([x.s.t, [x]]); });
  return `<div class="topics-line" role="img" aria-label="${label}">${by.map(([t, xs]) => `<div style="flex-grow:${xs.reduce((a, x) => a + x.w, 0)}">${line(xs.map(it), '', 'thick')}<span class="${xs.some(x => stateOf(RS, x) === 'now') ? 'on' : ''}">${esc(TOPICS[t].short)}</span></div>`).join('')}</div>`;
}
