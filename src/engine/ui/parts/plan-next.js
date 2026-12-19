import { skillOf } from '../../app/catalog.js';
import { planFor } from '../../app/plan.js';
import { BYID, SKBYID } from '../../app/store.js';
import { btn } from '../kit/page.js';
import { esc } from '../kit/text.js';

// After the final review: the types that go back to the plan
export function finNote(results) {
  const back = [...new Set(results.filter(r => !r.ok && !r.skipped).map(r => skillOf(BYID[r.id])))].filter(k => SKBYID[k]);
  return back.length ? `<p class="lead">De volta ao plano: ${back.map(k => esc(SKBYID[k].label)).join('; ')}.</p>` : '';
}
// At the end of a session started from the plan: the next task, or the end of the day
export function planNextBtn(fromPlan) {
  if (!fromPlan) return '';
  const p = planFor(false);
  return p.done || !p.list.length ? btn('Acabar por hoje', 'home', {}, 'primary big') : btn(`Seguir: ${esc(p.list[0].label)}`, 'planGo', { i: 0 }, 'primary big wrap');
}
