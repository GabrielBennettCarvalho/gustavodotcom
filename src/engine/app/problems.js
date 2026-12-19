import { EXAM_CLEAR, TRAIN_CLEAR } from '../domain/constants.js';
import { PB_DAY, PB_KIND, PB_REVIEW, PB_TOL, pbAlone, pbCells, pbFlat, pbLater, pbNominal, pbNum, pbParse, pbWorth } from '../domain/typed.js';
import { go, renderView } from './navigation.js';
import { planLog } from './pace.js';
import { partTopics } from './scope.js';
import { peek } from './stats.js';
import { BYID, C, S, save, TOPICS } from './store.js';

/* ---------- KEY PROBLEMS ("Problemas-chave") ----------
   The big exam problems, solved by typing the key values. Generic: a course only supplies data with STUDY.problems.
   A type has stages (guided → half done → alone), each one a whole problem split into steps.
   Rules:
   - a step that is stuck never blocks: hint after hint, and in the end the answer;
   - a concept (step.c) done cleanly last time is filled in next time, so nobody repeats arithmetic they have shown they can do;
   - a type is solved only with a problem done alone, no answer seen (a slip found and fixed is fine). A clean first
     problem goes straight to the alone one; otherwise the next stage comes the next day;
   - a solved type comes back a week later, alone, as a review; seeing the answer then sends it back to a stage with help;
   - the end screen shows the whole worked solution, and the stage's final result (stage.sol: { t, d }) when it has one.
   Progress lives in S.prob = { t: { typeId: { stage, done, due, last: { stageId: ms } } }, con: { concept: 1 | 0 } }.
   A problem left half done (back button, closed tab, refresh) is kept in S.pbCur and picks up where it stopped. */


export let pb = null;   // the problem being solved
export const pbDrop = () => { pb = null; };
// in the order of the course's topics, whichever file each problem came from
export const pbTypes = () => { const pt = partTopics(), ord = Object.keys(TOPICS); return (C.problems || []).filter(p => pt.includes(p.t)).map((p, i) => [ord.indexOf(p.t), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); };
const pbType = id => (C.problems || []).find(p => p.id === id);
// a finished type is reviewed with the problem seen longest ago
const pbOldest = (p, T) => p.stages.map((s, i) => [T.last[s.id] || 0, i]).sort((a, b) => a[0] - b[0])[0][1];
// a type can have several "alone" stages: the next one is the alone stage seen longest ago, so a retry gets new data
const pbAfter = (p, T, si) => { const n = si + 1; if (!p.stages[n] || !p.stages[n].alone) return Math.min(n, p.stages.length - 1);
  return pbFirstAlone(p, T); };
// after a failed alone stage, back to the last stage that still has help
const pbHelp = (p, si) => { for (let i = si - 1; i >= 0; i--) if (!p.stages[i].alone) return i; return 0; };
export const pbSolved = p => { const T = S.prob.t[p.id]; return !!(T && T.done && (!pbAlone(p) || p.stages.some(s => s.alone && T.last[s.id]))); };
const pbFirstAlone = (p, T) => p.stages.map((s, i) => [s.alone ? T.last[s.id] || 0 : Infinity, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][1];
export const pbOfSkill = k => (C.problems || []).find(p => p.skill === k) || null;
// problems still to do until the type is solved, if they go well: one with help (when it needs it), then one alone
export const pbLeft = p => { if (pbSolved(p)) return 0; const T = S.prob.t[p.id]; return !T ? (pbAlone(p) ? 2 : 1) : p.stages[pbStatus(p).stage].alone || !pbAlone(p) ? 1 : 2; };
export function pbStatus(p) {
  const T = S.prob.t[p.id], now = Date.now();
  if (!T) return { k: 'new', label: 'Por começar', due: true, stage: 0 };
  if (T.done && !pbSolved(p)) { const i = pbFirstAlone(p, T); return { k: 'next', label: `A seguir: ${PB_KIND[p.stages[i].kind]}`, due: true, stage: i }; }
  if (T.done) return { k: T.due <= now ? 'review' : 'done', label: T.due <= now ? 'Revisão' : `Pronto, revisão ${pbLater(T.due)}`, due: T.due <= now, stage: pbOldest(p, T) };
  return { k: T.due <= now ? 'next' : 'wait', label: T.due <= now ? `A seguir: ${PB_KIND[p.stages[T.stage].kind]}` : `Volta ${pbLater(T.due)}`, due: T.due <= now, stage: T.stage };
}
// answered right at least once, and not waiting in the mistakes lists
const pbQDone = id => { const s = peek(id); return BYID[id] && s.c > 0 && !(s.w && s.box < TRAIN_CLEAR) && !(s.ew && s.eb < EXAM_CLEAR); };
export function pbStart(id, planKey) {
  const p = pbType(id); if (!p) return; const st = pbStatus(p), si = st.stage, stage = p.stages[si];
  const review = st.k === 'review' || st.k === 'done', alone = !!stage.alone || review;
  const given = s => !alone && s.c && S.prob.con[s.c] === 1;
  const anyTodo = stage.steps.some(s => !given(s));
  // a step whose value the student already found in the multiple-choice questions of the same exam (step.qs) comes filled in
  const byQ = s => !alone && (s.qs || []).length > 0 && s.qs.every(pbQDone);
  const steps = stage.steps.map(s => ({ s, state: byQ(s) || (anyTodo && given(s)) ? 'given' : 'todo', byQ: byQ(s), wrong: 0, hints: 0, msg: '', marks: null,
    vals: pbCells(s).map(c => c.shown ? pbNum(c.v) : '') }));
  if (steps.every(x => x.state === 'given')) Object.assign(steps[steps.length - 1], { state: 'todo', byQ: false });   // always something to do
  pb = { p, si, stage, alone, review, steps, i: steps.findIndex(x => x.state === 'todo'), showing: false, stmtOpen: true, result: null, focus: null, lastCell: null, planKey: planKey || null, startedAt: Date.now() };
  // the same problem, left half done in the last 3 days: carry on from there, with the time already spent
  const K = pbSaved(p);
  if (K && K.si === si && K.st.length === steps.length) {
    K.st.forEach(([state, wrong, hints, vals], j) => Object.assign(steps[j], { state, wrong, hints, vals }));
    pb.i = Math.min(K.i, steps.length - 1); pb.planKey = planKey || K.key || null; pb.startedAt = Date.now() - Math.max(0, K.at - K.t0);
    if (pb.steps[pb.i].state !== 'todo') { const n = steps.findIndex(x => x.state === 'todo'); if (n < 0) { pbFinish(); return; } pb.i = n; }
  }
  go('problem');
}
export const pbSaved = p => { const K = S.pbCur; return K && K.id === p.id && Date.now() - K.at < 3 * PB_DAY ? K : null; };
export function pbKeep() {
  if (!pb || pb.result) return;
  S.pbCur = { id: pb.p.id, si: pb.si, i: pb.i, key: pb.planKey, t0: pb.startedAt, at: Date.now(), st: pb.steps.map(x => [x.state, x.wrong, x.hints, x.vals]) };
  save();
}
export function pbAdvance() {
  const n = pb.steps.findIndex(x => x.state === 'todo');
  if (n < 0) { pbFinish(); return; }
  pb.i = n; pb.showing = false; pb.focus = 'next';
  renderView();
}
function pbDoneStep(x, state) { x.state = state; x.marks = null; x.msg = ''; if (state === 'clean') pbAdvance(); else { pb.showing = true; pb.focus = 'cont'; renderView(); } }
// an alone stage (and a review) is one answer sheet: the statement and the boxes of the results, with no steps to follow
function pbCheckSheet() {
  const todo = pb.steps.filter(x => x.state === 'todo');
  if (todo.some(x => pbCells(x.s).some((c, i) => !c.shown && pbParse(x.vals[i]) === null))) {
    pb.msg = 'Preenche todas as caixas. Aceita frações, como 2/3.'; todo.forEach(x => { x.marks = null; x.msg = ''; }); pb.focus = 'empty'; renderView(); return; }
  pb.msg = '';
  for (const x of todo) {
    const s = x.s, cells = pbCells(s), tol = s.tol || PB_TOL, got = cells.map((c, i) => c.shown ? c.v : pbParse(x.vals[i]));
    x.marks = cells.map((c, i) => Math.abs(got[i] - c.v) <= tol);
    if (x.marks.every(Boolean)) { x.state = x.wrong ? 'helped' : 'clean'; x.msg = ''; continue; }
    x.wrong++; const miss = (s.miss || []).find(m => pbFlat(m.v).every((v, i) => Math.abs(v - got[i]) <= tol));
    x.msg = miss ? miss.m : 'Ainda não.';
  }
  if (pb.steps.every(x => x.state !== 'todo')) { pbFinish(); return; }
  pb.focus = 'bad'; renderView();
}
export function pbCheck() {
  if (!pb || pb.showing) return; if (pb.alone) { pbCheckSheet(); return; }
  const x = pb.steps[pb.i], s = x.s, cells = pbCells(s), vals = x.vals.map(pbParse), tol = s.tol || PB_TOL;
  if (cells.some((c, i) => !c.shown && vals[i] === null)) { x.msg = 'Preenche todas as caixas. Aceita frações, como 2/3.'; x.marks = null; pb.focus = 'empty'; renderView(); return; }
  const got = cells.map((c, i) => c.shown ? c.v : vals[i]);
  x.marks = cells.map((c, i) => Math.abs(got[i] - c.v) <= tol);
  if (x.marks.every(Boolean)) { pbDoneStep(x, x.wrong || x.hints ? 'helped' : 'clean'); return; }
  x.wrong++;
  const miss = (s.miss || []).find(m => pbFlat(m.v).every((v, i) => Math.abs(v - got[i]) <= tol));
  const typed = cells.filter(c => !c.shown).length, right = x.marks.filter((ok, i) => ok && !cells[i].shown).length;
  x.msg = miss ? miss.m : typed > 1 ? `Ainda não: ${right} de ${typed} valores certos.` : 'Ainda não.';
  pb.focus = 'bad'; renderView();
}
function pbReveal() { const x = pb.steps[pb.i]; x.vals = pbCells(x.s).map(c => pbNum(c.v)); pbDoneStep(x, 'revealed'); }
export function pbHint() {
  if (!pb || pb.showing) return;
  if (pb.alone) { pb.steps.filter(x => x.state === 'todo').forEach(x => { x.vals = pbCells(x.s).map(c => pbNum(c.v)); x.state = 'revealed'; }); pbFinish(); return; }
  const x = pb.steps[pb.i], n = (x.s.hints || []).length;
  if (x.hints >= n) { pbReveal(); return; }
  x.hints++; renderView();
}
function pbFinish() {
  const typed = pb.steps.filter(x => x.state !== 'given'), now = Date.now();
  const heavy = typed.some(x => x.state === 'revealed' || x.wrong + x.hints > 2), clean = typed.every(x => x.state === 'clean');
  const frac = pb.steps.reduce((a, x) => a + pbWorth(x), 0) / pb.steps.length;
  const marks = pb.stage.pts ? Math.round(frac * pb.stage.pts * 2) / 2 : null;
  const xp = typed.reduce((a, x) => a + (x.state === 'clean' ? 10 : x.state === 'helped' ? 4 : 0), 0) + (clean ? 20 : 0);
  S.xp += xp;
  const cons = {}; typed.forEach(x => { if (x.s.c) cons[x.s.c] = cons[x.s.c] !== 0 && x.state === 'clean' ? 1 : 0; }); Object.assign(S.prob.con, cons);
  const T = S.prob.t[pb.p.id] || (S.prob.t[pb.p.id] = { stage: 0, done: false, due: 0, last: {} }), N = pb.p.stages.length;
  T.last[pb.stage.id] = now;
  const wasAlone = !!pb.stage.alone || (!pbAlone(pb.p) && pb.si === N - 1);
  let next;
  if (pb.review) {
    if (clean) { T.done = true; T.due = now + 3 * PB_REVIEW; next = 'Volta daqui a 3 semanas.'; }
    else if (!heavy) { T.due = now + PB_REVIEW; next = 'Volta daqui a uma semana.'; }
    else { T.done = false; T.stage = Math.min(1, N - 1); T.due = now + PB_DAY; next = 'Amanhã há outro, com mais ajuda.'; }
  } else if (wasAlone && !heavy) { T.done = true; T.due = now + PB_REVIEW; next = 'Está feito. Volta daqui a uma semana.'; }
  else if (clean && pb.si === 0 && pbAlone(pb.p)) { T.done = false; T.stage = pbFirstAlone(pb.p, T); T.due = now + PB_DAY; next = 'Amanhã fazes um sem pistas. É o último.'; }
  else if (clean) { T.done = false; T.stage = pbAfter(pb.p, T, pb.si); T.due = now + PB_DAY; next = 'Amanhã fazes um sem pistas. É o último.'; }
  else if (pb.stage.alone || pb.si === N - 1) { T.done = false; T.stage = pbHelp(pb.p, pb.si); T.due = now + PB_DAY; next = 'Amanhã há outro, com mais ajuda.'; }
  else { T.stage = pbAfter(pb.p, T, pb.si); T.due = now + PB_DAY; next = 'Amanhã há outro parecido.'; }
  planLog(pb.planKey || 'pb:' + pb.p.id, now - pb.startedAt, pb.steps.length, pbNominal(pb.p));
  S.pbCur = null; S.rounds++; save();
  pb.result = { frac, marks, xp, clean, heavy, next, more: !T.done };
  go('problem');
}
