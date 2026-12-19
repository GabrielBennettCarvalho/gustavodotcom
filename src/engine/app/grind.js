import { daysSince, todayStr } from '../domain/dates.js';
import { pbParse } from '../domain/typed.js';
import { skillQs } from './catalog.js';
import { go, renderView } from './navigation.js';
import { planLog, planToday } from './pace.js';
import { readiness } from './readiness.js';
import { daysLeft, noCalcNow, partTopics } from './scope.js';
import { peek } from './stats.js';
import { C, S, save, SKBYID, SKILLS } from './store.js';

/* ---------- GRIND MODE: endless exercises with new values ----------
   Optional practice under an exam type: every exercise is generated, the student types the result, and another one
   follows for as long as they want. It never counts for a type to be ready and is never a task of the plan.
   Generic: a course supplies generators with STUDY.grinds (see README, Grind Mode). A grind:
     { id, skill, name: 'descida do gradiente' (as in "não mexes em …"), vars: [{ id, label, gen: R => exercise }] }
   An exercise: { q: statement, d: diagram (or a list, one per line), res: [results], e: worked solution }. A result is one of
     { name, ans: [numbers], alt: [other right answers], miss: [{ v, m }] }   boxes, one per number (alt: a vector with either sign)
     { name, f: net => value, out: net => output, as: 'the formula as text', miss: [{ f, m }] }   a formula, typed
     { pick: [lines], a: index, say: 'verdict' }             choose one; without say, it is the line with the mistake
   - Variants come mixed, the ones that went wrong more often; after a mistake the next one is of the same kind.
   - Right means right at the first check. A wrong result can be fixed, or the solution opened.
   - Spacing: the home shows a small optional strip ("Há 9 dias que não mexes em …") when a trained type was left alone
     for GR_GAP[level] days. The first GR_ROUND exercises of a day move the level: up with at most one wrong, else to 0.
   S.grind[id] = { n: done, ok: right, last: ms, lv: level, d: day the level last moved, v: { variant: extra weight 0–3 } }.
   It travels in the progress key, without v. */
export const GR_GAP = [2, 5, 12, 21], GR_ROUND = 3, GR_ENOUGH = 5, GR_TOL = 0.011, GR_XP = 5;
export const GR = GRIND;
export let gr = null;   // the grind on screen: { g, only: variant or '', ex, v: variant, first: was the last check the first, … }
export const grindDrop = () => { gr = null; };
const grindAll = () => { const pt = partTopics(); return (C.grinds || []).filter(g => SKBYID[g.skill] && pt.includes(SKBYID[g.skill].t)); };
export const grindOf = k => (C.grinds || []).find(g => g.skill === k) || null;
export const grindRec = g => (S.grind || {})[g.id] || { n: 0, ok: 0, last: 0, lv: 0, d: '', v: {} };
export const grindAgo = ms => { const d = daysSince(ms); return d <= 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`; };
/* ---------- which exercise ---------- */
export function grindNew(v) {
  const g = gr.g, w = grindRec(g).v || {};
  // mixed: a variant that went wrong weighs more, and the same one does not come twice in a row
  let V = g.vars.find(x => x.id === (v || gr.only));
  if (!V) { const pool = g.vars.length > 1 ? g.vars.filter(x => x.id !== gr.v) : g.vars, W = pool.map(x => 1 + (w[x.id] || 0)); let r = Math.random() * W.reduce((a, b) => a + b, 0);
    V = pool.find((x, i) => (r -= W[i]) < 0) || pool[0]; }
  let ex; for (let i = 0; i < 5; i++) { ex = V.gen(GR.rng(Math.floor(Math.random() * 2 ** 32))); if (ex.q !== gr.lastQ) break; }
  Object.assign(gr, { v: V.id, ex, lastQ: ex.q, t0: Date.now(), tries: 0, done: null, msg: '', focus: 'first',
    res: ex.res.map(r => ({ r, vals: r.ans ? r.ans.map(() => '') : [''], ok: false, marks: null, msg: '' })) });
}
// want: how many were asked for (from the home strip); 0 = until they leave
export function grindStart(id, from, want = 0) {
  const g = (C.grinds || []).find(x => x.id === id); if (!g) return;
  gr = { g, only: '', v: '', from, want, n: 0, ok: 0, run: 0 }; grindNew(); go('grind');
}
/* ---------- checking ---------- */
export function grindTree(t) { try { return GR.parse(t); } catch { return null; } }
export function grindCheck() {
  if (!gr || gr.done) return;
  const todo = gr.res.filter(x => !x.ok);
  const bad = todo.find(x => x.r.ans ? x.vals.some(v => pbParse(v) === null) : !grindTree(x.vals[0]));
  if (bad) { gr.msg = bad.r.ans ? 'Preenche todas as caixas. Aceita frações, como 2/3.' : bad.vals[0].trim() ? 'Fórmula inválida. Pode faltar um parêntese.' : 'Escreve a fórmula.'; gr.focus = 'empty'; renderView(); return; }
  gr.msg = '';
  for (const x of todo) {
    const r = x.r; let miss;
    if (r.ans) { const got = x.vals.map(pbParse), tol = r.tol || GR_TOL; const mk = A => got.map((v, i) => Math.abs(v - A[i]) <= tol), all = [r.ans, ...(r.alt || [])].map(mk); x.marks = all.find(m => m.every(Boolean)) || all[0]; x.ok = x.marks.every(Boolean);
      miss = (r.miss || []).find(m => m.v.every((v, i) => Math.abs(v - got[i]) <= tol)); }
    else { const T = grindTree(x.vals[0]); x.ok = GR.same(T, r.f, r.out); x.marks = [x.ok]; miss = (r.miss || []).find(m => GR.same(T, m.f, r.out)); }
    x.msg = x.ok ? '' : miss ? miss.m : 'Ainda não.';
  }
  gr.tries++;
  if (gr.res.every(x => x.ok)) grindDone(gr.tries === 1 ? 'ok' : 'fixed'); else { gr.focus = 'bad'; renderView(); }
}
// the mistake variant: one tap answers
export function grindPick(i) { if (!gr || gr.done) return; gr.tries++; gr.picked = i; grindDone(i === gr.res[0].r.a ? 'ok' : 'shown'); }
export function grindDone(how) {
  const ok = how === 'ok', g = gr.g, now = Date.now(), td = todayStr(); gr.done = how; gr.focus = 'next'; gr.n++; if (ok) { gr.ok++; gr.run++; } else gr.run = 0;
  if (!S.grind) S.grind = {}; const r = S.grind[g.id] = Object.assign({ lv: 0, d: '', v: {} }, grindRec(g)); r.v = r.v || {};
  r.n++; if (ok) r.ok++; r.last = now; r.v[gr.v] = Math.max(0, Math.min(3, (r.v[gr.v] || 0) + (ok ? -1 : 1)));
  // the first few of the day say how well it is remembered
  if (gr.n === GR_ROUND && r.d !== td) { r.lv = gr.ok >= GR_ROUND - 1 ? Math.min(GR_GAP.length - 1, r.lv + 1) : 0; r.d = td; }
  if (ok) S.xp += GR_XP;
  planLog(gr.n >= GR_ROUND ? 'grind' : null, Math.min(now - gr.t0, 240e3), 1, 0, true);
  save(); renderView();
}
/* On the home: the trained type left alone for longest past its gap. One a day at most, and "Hoje não" hides it. Near the
   test the gaps shrink, so everything comes by at least once more. */
export function grindDue() {
  if (!SKILLS.length || noCalcNow() || planToday().did.includes('grind')) return null; const dl = daysLeft();
  const L = grindAll().map(g => { if (readiness(g.skill).state === 'todo') return null; const r = grindRec(g);
    const last = Math.max(r.last || 0, ...skillQs(g.skill).map(q => peek(q.id).last || 0)); if (!last) return null;
    let gap = GR_GAP[r.lv] || GR_GAP[0]; if (dl !== null && dl > 0) gap = Math.min(gap, Math.max(1, Math.ceil(dl / 3)));
    return { g, days: daysSince(last), over: daysSince(last) / gap }; }).filter(x => x && x.over >= 1).sort((a, b) => b.over - a.over);
  return L[0] || null;
}
