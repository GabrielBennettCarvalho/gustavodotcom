import { go } from './navigation.js';
import { bdAll, partTopics } from './scope.js';
import { S } from './store.js';

/* ---------- DIAGRAM WORKSHOP ("Oficina de diagramas") ----------
   "Do texto ao diagrama": the exam asks to draw a diagram from a statement, so the student learns it in three turns,
   a day or more apart:
   1. Construir (stage 0): the statement is read decision by decision. Each part asks one decision (tap the concepts in the
      text, pick the relations, choose the multiplicities, the trigger of a transition…), and the diagram grows with every
      right answer. Each piece is tied to the sentence it comes from: tap a piece of the diagram and its sentence lights up.
   2. No papel (stage 1, the next day): the statement alone, drawn on paper with the test's time, then marked against the
      solution with a rubric (one line per decision: tenho / em parte / falta). BD_PASS or more finishes it; less goes
      back to Construir the next day.
   3. A finished exercise comes back once on paper, a week later.
   "Ver resolvido" (watch) plays the decisions one by one, answer and reason, as a worked example (no progress).
   Generic: a course supplies STUDY.builds(id, [{ id, t, skill, title, short, src, pts, min, ask, uod, d, given, parts, les,
   extra }]) and its render draws d with d.only (the ids shown so far) and d.hi (the ids just added), marking each piece
   with data-el. A part is { id, kind: 'spans' | 'pick' | 'one' | 'rows', ask, e, el, from, rub, pts, trap, why, … }:
     spans: tap in the statement the spans [[text|id]] that answer (ans: [ids], opt: ids that count either way)
     pick:  several options (o, a: [indexes], opt: indexes that count either way)
     one:   one option (o, a: index or [indexes accepted])
     rows:  one choice per row (rows: [{ lb, o, a }]), e.g. both multiplicities of an association
   el: the diagram ids the part adds; from: the sentence ids it reads; rub: its line in the paper rubric; why: the reason
   a wrong choice is wrong (by option index or span id).
   Progress: S.bld = { buildId: { stage, done, due, last, best } } (in the progress key extras as bd); a turn left half
   way is kept in S.bdCur for 3 days. A type (skill) is ready only when its builds (all but extra: true) are done. */
export const BD_DAY = 864e5, BD_PASS = 0.75, BD_REVIEW = 7 * BD_DAY, BD_KEEP = 3 * BD_DAY;
export const BD_STAGE = ['Construir', 'No papel'];
export const bdById = id => bdAll().find(b => b.id === id);
export const bdPartList = () => { const pt = partTopics(); return bdAll().filter(b => pt.includes(b.t)); };
const bdOfSkill = k => bdAll().filter(b => b.skill === k);
export const bdNeed = k => bdOfSkill(k).filter(b => !b.extra);
export const bdRecs = () => S.bld || (S.bld = {});
export const bdDone = b => { const r = (S.bld || {})[b.id]; return !!(r && r.done); };
export const bdTouched = b => !!(S.bld || {})[b.id];
const bdLater = ms => { const d = Math.ceil((ms - Date.now()) / BD_DAY); return d <= 1 ? 'amanhã' : `daqui a ${d} dias`; };
export function bdStatus(b) {
  const r = (S.bld || {})[b.id], now = Date.now();
  if (!r) return { k: 'new', stage: 0, due: true, label: 'Por começar' };
  if (r.done) return r.due && r.due <= now ? { k: 'review', stage: 1, due: true, label: 'Revisão no papel' } : { k: 'done', stage: 1, due: false, label: r.due ? `Pronto, revisão ${bdLater(r.due)}` : 'Pronto' };
  const s = r.stage | 0;
  return r.due && r.due > now ? { k: 'wait', stage: s, due: false, label: `${BD_STAGE[s]} ${bdLater(r.due)}` } : { k: 'next', stage: s, due: true, label: `A seguir: ${BD_STAGE[s]}` };
}
// minutes: building goes about a minute a decision; paper is the test's own time plus marking it
export const bdMin = (b, stage) => stage ? (b.min || 10) + 4 : Math.max(5, Math.round(b.parts.length * 1.1 + 2));
export const bdLabel = (b, st) => st.k === 'review' ? `Rever no papel: ${b.short || b.title}` : st.stage ? `No papel: ${b.short || b.title}` : `Construir: ${b.short || b.title}`;
export const bdSaved = b => { const K = S.bdCur; return K && K.id === b.id && Date.now() - K.at < BD_KEEP ? K : null; };
// The plan's task for a type: its first build still to do whose turn is due (paper waits without paper).
export function bdTaskFor(k, w, np) {
  for (const b of bdNeed(k)) {
    if (bdDone(b) && bdStatus(b).k !== 'review') continue;
    const st = bdStatus(b); if (!st.due) return null;   // the next turn of this one comes another day: the next build waits for it
    if (np && st.stage) return null;
    return { key: `bd:${b.id}:${st.k === 'review' ? 'r' : st.stage}`, kind: 'build', skill: k, w, id: b.id, label: bdLabel(b, st),
      why: st.stage ? 'Desenhas sozinho e corriges com a solução.' : 'Com ajuda, peça a peça.', min: bdMin(b, st.stage), fq: 0, fl: 0 };
  }
  return null;
}
// work still ahead in a type's builds, in minutes (for the pace): every turn not done yet
export const bdWorkLeft = k => bdNeed(k).reduce((a, b) => { if (bdDone(b)) return a; const s = bdStatus(b).stage; return a + (s ? 0 : bdMin(b, 0)) + bdMin(b, 1); }, 0);
export function bdStart(id, planKey, mode) {
  const b = bdById(id); if (!b) return;
  const st = bdStatus(b), m = mode || (st.stage ? 'paper' : 'guided');
  go('build', { bd: id, mode: m, review: st.k === 'review', planKey: planKey || null });
}
