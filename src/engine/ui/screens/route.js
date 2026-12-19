import { UNLOCK } from '../../domain/constants.js';
import { routeProgress } from '../../app/catalog.js';
import { curItem, next, ses, start } from '../../app/session.js';
import { C } from '../../app/store.js';
import { on, onKey } from '../kit/actions.js';
import { steps } from '../kit/line.js';
import { btn, focus, list, page, row } from '../kit/page.js';
import { esc } from '../kit/text.js';

// the exam route: its parts in order, each with its theory and its exercises
export function routeNext() { const L = C.route.stops, x = L[L.findIndex(s => s.id === ses.stop) + 1]; return x ? [`${esc(x.part || 'A seguir')}: ${esc(x.title)}`, 'routeStop', { k: x.id }] : ['Percurso', 'view', { v: 'routepick' }]; }
export function RoutePick() {
  const R = C.route, L = R.stops.map(x => ({ x, p: routeProgress(x) })), next = L.find(y => y.p.pct < UNLOCK);
  return page(esc(R.heading || R.title || 'Percurso do exame'), list(L.map(y => row({ act: 'routeStop', data: { k: y.x.id }, mark: y.p.pct >= UNLOCK ? 'ready' : y === next ? 'now' : 'todo', title: `${y.x.part ? `${esc(y.x.part)}: ` : ''}${esc(y.x.title)}`, sub: esc(y.x.sum || ''), end: `${y.p.done} de ${y.p.total}` }))), { back: ['Matéria', 'tab', { k: 'matter' }], lead: esc(R.intro || ''), cls: 'mid' });
}
export function BriefScreen() {
  const it = curItem(), x = C.route.stops.find(s => s.id === it.stop), drill = it.part === 'drill';
  return focus({ items: steps(ses.items.length, ses.i, true), count: esc(x.part || ''), main: `<h1 class="lesson-t">${esc(x.title)}${drill ? ', como no exame' : ''}</h1><div class="lesson brief">${drill ? x.drillIntro || '<p>Perguntas como as do exame, misturadas. Se precisares de papel, salta.</p>' : x.brief}</div>`,
    foot: btn(drill ? 'Começar' : 'Ir para a teoria', 'next', {}, 'primary big', 'id="nextBtn"') });
}
on({ routeStop: d => start('route', { stop: d.k }) });
onKey('brief', ev => { if (ev.key === 'Enter') { ev.preventDefault(); next(); } });
