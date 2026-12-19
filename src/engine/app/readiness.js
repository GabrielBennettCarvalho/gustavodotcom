import { BD_W, PB_W } from '../domain/constants.js';
import { byLevel, isPast, skillNeed } from '../domain/questions.js';
import { bdDone, bdNeed, bdTouched } from './builds.js';
import { partSkills, skillAt, skillQs } from './catalog.js';
import { pbOfSkill, pbSolved } from './problems.js';
import { noCalcNow } from './scope.js';
import { isPending, peek } from './stats.js';
import { S } from './store.js';

// noCalc: the others are picked among the questions without calculations first (they count just the same)
function skillLeft(k, noCalc) {
  const qs = skillQs(k), fresh = q => !isPending(q.id) && !peek(q.id).c;
  const pend = qs.filter(q => isPending(q.id)), past = qs.filter(q => isPast(q) && fresh(q)), ok = qs.filter(q => !isPending(q.id) && peek(q.id).c).length;
  const more = Math.max(0, skillNeed(qs) - ok - pend.length - past.length);
  const rest = qs.filter(q => !isPast(q) && fresh(q)).sort((a, b) => (noCalc ? !!a.calc - !!b.calc : 0) || byLevel(a, b)).slice(0, more);
  return [...pend.sort(byLevel), ...[...past, ...rest].sort(byLevel)];
}
// what it needs that can be done now: without calculations, only the questions without them (the rest waits for paper)
export const skillLeftNow = k => { const np = noCalcNow(); return skillLeft(k, np).filter(q => !np || !q.calc); };
export function readiness(k) {
  const qs = skillQs(k), need = skillNeed(qs), left = skillLeft(k).length; let ok = 0, pend = 0, tried = 0;
  qs.forEach(q => { const s = peek(q.id); const p = isPending(q.id);
    if (s.c || s.w || s.ew) tried++; if (p) pend++; else if (s.c) ok++; });
  const B = bdNeed(k), bd = B.filter(bdDone).length, bdLeft = B.length - bd, bdTried = B.some(bdTouched);
  const p = pbOfSkill(k), pbn = p ? 1 : 0, pbOk = p && pbSolved(p) ? 1 : 0, pbTried = !!(p && S.prob.t[p.id]);
  const state = !qs.length && !B.length ? 'none' : !left && !bdLeft && pbOk === pbn ? 'ready' : tried || bdTried || pbTried ? 'training' : 'todo';
  const W = need + B.length * BD_W + pbn * PB_W;
  return { total: qs.length + B.length, need, left, done: need - Math.min(need, left), ok, pend, state, bn: B.length, bd, bdLeft, pb: p, pbLeft: pbn - pbOk, pct: W ? (need - Math.min(need, left) + bd * BD_W + pbOk * PB_W) / W : 0 };
}
export function readySummary() {
  const rows = partSkills().map(s => ({ s, r: readiness(s.id), w: Math.max(1, (s.seen || []).length) })).filter(x => x.r.total);
  const W = rows.reduce((a, x) => a + x.w, 0);
  const next = rows.filter(x => x.r.state !== 'ready').sort((a, b) => skillAt(a.s) - skillAt(b.s))[0];
  return { rows, ready: rows.filter(x => x.r.state === 'ready').length, pct: W ? rows.reduce((a, x) => a + x.w * x.r.pct, 0) / W : 0, next: next && next.s };
}
// The personal cheat sheet holds the types you got wrong at least once, plus the ones you pinned
export const sheetMine = s => S.pins[s.id] === 1 || (S.pins[s.id] !== 0 && skillQs(s.id).some(q => { const x = peek(q.id); return x.w || x.ew; }));
