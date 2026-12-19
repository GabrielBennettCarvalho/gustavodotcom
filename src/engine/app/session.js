import { XP } from '../domain/constants.js';
import { makeItem, viewOf } from '../domain/questions.js';
import { examReviewPool, extraApi, levelLeft, pastGroups, pick, reviewPool, skillOf, skippedPool, suppPool, trainPool, unlocked } from './catalog.js';
import { buildExam, examKeep, examPartial, examRec, examThemes, isHalf, openThemes, themeFinish, themeItems, themeKey, themeName } from './exams.js';
import { learnItems, routeItems } from './learn.js';
import { go, renderView, toast } from './navigation.js';
import { planLog, planSample } from './pace.js';
import { skillRound } from './rounds.js';
import { calcMode, examCfg, inTopics, noCalcNow, testDate } from './scope.js';
import { isPending, st } from './stats.js';
import { BANK, BYID, C, LESSONS, LEVELS, S, save, SKBYID, TOPICS } from './store.js';

export let ses = null; // active session
export const dropSession = () => { ses = null; };
export function start(mode, opts = {}) {
  let items = [], title = '', timeLimit = 0;
  const pool = trainPool();
  if (mode !== 'route' && !BANK.some(inTopics)) { toast('Escolhe pelo menos um tema.'); return; }
  if (mode === 'level') { const L = opts.level, of = opts.topic ? [opts.topic] : undefined, lp = pool.filter(q => q.l === L && (!of || q.t === opts.topic));
    // from the plan, with fewer than a round left to finish the level: just those
    const left = levelLeft(L, of);
    items = (opts.planKey && left.length && left.length < 10 ? left : pick(lp, 10)).map(makeItem); title = `${of ? `${TOPICS[opts.topic].short}, nível` : 'Nível'} ${L}: ${LEVELS[L - 1].t}`; }
  if (mode === 'review') { items = reviewPool().slice(0, 12).map(makeItem); title = 'Rever erros'; if (!items.length) { toast('Ainda não tens erros de treino para rever.'); return; } }
  if (mode === 'skipped') { items = skippedPool().slice(0, 12).map(makeItem); title = 'Perguntas saltadas'; if (!items.length) { toast('Não tens perguntas saltadas.'); return; } }
  if (mode === 'reviewExam') { items = examReviewPool().slice(0, 12).map(makeItem); title = 'Rever erros do exame simulado'; if (!items.length) { toast('Ainda não tens erros de exame para rever.'); return; } }
  if (mode === 'warm' || mode === 'recap') { items = (opts.ids || []).filter(id => BYID[id]).map(id => makeItem(BYID[id])); title = mode === 'warm' ? 'Aquecimento' : 'Rever o dia'; if (!items.length) { toast('Nada para rever agora.'); return; } }
  if (mode === 'extra') { const x = (C.extras || []).find(e => e.id === opts.extra); if (!x) return; items = (x.questions(extraApi()) || []).map(makeItem); title = x.title; }
  if (mode === 'exam') { items = buildExam().map(makeItem); title = 'Exame simulado'; timeLimit = examCfg().min * 60; }
  if (mode === 'supp') { items = pick(suppPool(), 10).sort((a, b) => a.l - b.l).map(makeItem); title = 'Suplementares'; }
  if (mode === 'skill') { const s = SKBYID[opts.k]; if (!s) return; const R = skillRound(s); items = R.qs.map(makeItem); title = R.title; }
  if (mode === 'theme') { items = themeItems(opts.theme); title = `Rever o tema: ${themeName(opts.theme.key)}`; }
  if (mode === 'near') { items = (opts.ids || []).filter(id => BYID[id]).map(id => makeItem(BYID[id])); title = 'Acabar o que está quase'; }
  if (mode === 'final') { items = (opts.ids || []).filter(id => BYID[id]).map(id => makeItem(BYID[id])); title = 'Revisão final'; }
  if (mode === 'past') {
    const g = pastGroups().find(x => x.key === opts.key); if (!g) return; title = g.key;
    items = g.qs.map(makeItem);
  }
  if (mode === 'learn') {
    const t = opts.topic; title = opts.title || `Aprender: ${TOPICS[t].short}`;
    // in "Só contas" a lesson with no calculation questions is skipped: that theory was already done
    LESSONS.filter(l => l.t === t && (!opts.les || opts.les.includes(l.id))).forEach(l => {
      const li = learnItems(l);
      if (calcMode() === 'math' && !li.some(x => x.kind === 'q')) return;
      items.push(...li); });
    // from the plan, a type's theory and its training in one task: the questions follow the lessons
    if (opts.k && SKBYID[opts.k]) { const had = new Set(items.filter(x => x.kind === 'q').map(x => x.id));
      items.push(...skillRound(SKBYID[opts.k]).qs.filter(q => !had.has(q.id)).map(makeItem)); }
  }
  if (mode === 'route') { const x = (C.route.stops || []).find(s => s.id === opts.stop); if (!x) return; items = routeItems(x); title = `${x.part ? x.part + ': ' : ''}${x.title}`; }
  if (mode === 'retry') { items = opts.ids.map(id => BYID[id]).filter(Boolean).map(makeItem); title = opts.title || 'Repetir erros'; }
  if (!items.length) { toast(noCalcNow() ? 'O que falta aqui precisa de papel.' : 'Não há perguntas aqui.'); return; }
  // flag the questions waiting in review, so the student knows which one they are fixing (never in the mock exam)
  if (mode !== 'exam') items.forEach(it => { if (it.kind === 'q' && isPending(it.id)) it.rev = true; });
  ses = { mode, title, items, i: 0, planKey: opts.planKey || null, results: [], picked: new Set(), answered: false, xp: 0, timeLimit, startedAt: Date.now(), itemAt: Date.now(), level: opts.level, stop: opts.stop, nextWasOpen: !!opts.level && opts.level < LEVELS.length && unlocked(opts.level + 1), topic: opts.topic, skill: mode === 'skill' || (mode === 'learn' && opts.k) ? opts.k : null, examGrading: mode === 'reviewExam' || !!opts.examGrading, theme: mode === 'theme' ? opts.theme.key : null, ended: false };
  sesKeep(); go(viewOf(items[0]));
}
/* ---------- partial credit (exam: { partial: true, heavy: n }) ----------
   As in IEco's exams: full marks for all the right options and only those; half when some right one was picked but not
   exactly that; zero with only wrong ones, or with every option picked when not all are right. The first `heavy`
   questions are worth double. Contradictory choices (zero in the real exam) can't be told apart here. */
export const isMulti = q => Array.isArray(q.a) || !!(ses && ses.mode === 'exam' && examCfg().partial);
export function themeStart(key, d) {
  const rec = d && examRec(d), x = (rec ? examThemes(rec) : openThemes()).find(t => t.key === key);
  if (!x) { toast('Este tema já não está por rever.'); return; }
  const planKey = themeKey(x), K = sesSaved(); if (K && K.planKey === planKey) { sesResume(); return; }   // left half way: never start it over
  start('theme', { theme: x, planKey });
}
export const curItem = () => ses.items[ses.i];
export const qCount = () => ses.items.filter(x => x.kind === 'q').length;
export const qIndex = () => ses.items.slice(0, ses.i + 1).filter(x => x.kind === 'q').length;
export function choose(oi) {
  if (!ses || ses.answered) return; const q = BYID[curItem().id];
  if (isMulti(q)) { ses.picked.has(oi) ? ses.picked.delete(oi) : ses.picked.add(oi); renderView(); return; }
  ses.picked = new Set([oi]);
  if (ses.mode === 'exam') { renderView(); return; }   // in the mock exam the answer can still change, until "Seguinte"
  grade();
}
export function grade() {
  record();
  if (ses.mode === 'exam') { next(); return; }
  renderView();
}
// marks the question on screen with the options picked
function record() {
  const it = curItem(), q = BYID[it.id]; const picked = [...ses.picked];
  const right = Array.isArray(q.a) ? q.a : [q.a], ok = picked.length === right.length && right.every(x => ses.picked.has(x));
  ses.answered = true; ses.results.push({ item: it, id: q.id, ok, picked }); sesKeep();
  const s = st(q.id); s.last = Date.now();
  if (S.skipped && S.skipped[q.id]) delete S.skipped[q.id];   // answered: leaves the "Saltadas" list
  if (ses.mode === 'exam') { if (ok) s.c++; else { s.ew++; s.eb = 0; } }           // exam mistake: goes to the exam review
  else if (ses.examGrading) { if (ok) { s.c++; s.eb++; } else { s.ew++; s.eb = 0; } }
  else if (ok) { s.c++; if (ses.mode !== 'recap') s.box = Math.min(5, s.box + 1); } else { s.w++; s.box = 0; if (S.warmK) delete S.warmK[q.id]; }   // the same day again proves no spacing
  if (ses.mode === 'final' && skillOf(q)) { if (!S.fin) S.fin = {}; S.fin[skillOf(q)] = [Date.now(), testDate()]; }   // this type is reviewed (app/plan.js)
  if (ses.mode !== 'exam') { const gain = ok ? XP[q.l] + (s.c === 1 && !s.w && !s.ew ? 5 : 0) : 0; S.xp += gain; ses.xp += gain; }
  save();
}
// Skip: in training it goes to the "Saltadas" list (not a mistake, no XP); in the mock exam it is a blank answer.
export function skip() {
  if (!ses || ses.answered) return; const it = curItem(); if (!it || it.kind !== 'q') return;
  ses.results.push({ item: it, id: it.id, ok: false, skipped: true, picked: [] });
  if (ses.mode !== 'exam') { if (!S.skipped) S.skipped = {}; S.skipped[it.id] = Date.now(); save(); }
  ses.answered = true; next();
}
// The time on each card and answer feeds the student's pace (not the mock exam, which has a clock, nor the daily
// and final reviews, whose questions are already known). A skipped question says nothing.
const PACE_OFF = ['exam', 'warm', 'recap', 'final'];
export function next() {
  if (!ses) return;
  { const it = curItem(), r = ses.results[ses.results.length - 1];
    if (ses.itemAt && !PACE_OFF.includes(ses.mode) && it && (it.kind === 'lesson' || (ses.answered && r && r.item === it && !r.skipped))) planSample(it, Date.now() - ses.itemAt); }
  ses.itemAt = Date.now();
  if (ses.i >= ses.items.length - 1) { finish(); return; }
  ses.i++; ses.picked = new Set(); ses.answered = false; sesKeep();
  go(viewOf(curItem()));
}
/* A round left half way (back to the start, the formulas, a closed tab) is kept in S.sesCur for 3 days; the home
   offers to carry on from the question where it stopped. The answers themselves were saved as they were given.
   Not for the mock exam, which has a clock. */
const SES_KEEP = 3 * 864e5;
function sesKeep() {
  if (!ses || ses.ended || ses.mode === 'exam') return;
  S.sesCur = { mode: ses.mode, title: ses.title, items: ses.items, i: ses.i, answered: ses.answered, results: ses.results, xp: ses.xp, planKey: ses.planKey,
    level: ses.level, stop: ses.stop, topic: ses.topic, skill: ses.skill, theme: ses.theme, examGrading: ses.examGrading, t0: ses.startedAt, at: Date.now() };
  save();
}
export const sesSaved = () => { const K = S.sesCur; return K && Date.now() - K.at < SES_KEEP && K.items.every(x => x.kind !== 'q' || BYID[x.id]) ? K : null; };
export function sesResume() {
  const K = sesSaved(); if (!K) { S.sesCur = null; save(); renderView(); return; }
  ses = { mode: K.mode, title: K.title, items: K.items, i: K.i, results: K.results, xp: K.xp || 0, planKey: K.planKey, level: K.level, stop: K.stop, topic: K.topic,
    skill: K.skill, theme: K.theme, examGrading: K.examGrading, picked: new Set(), answered: false, timeLimit: 0, startedAt: Date.now() - Math.max(0, K.at - K.t0), itemAt: Date.now(), nextWasOpen: false, ended: false };
  if (K.answered) { if (ses.i >= ses.items.length - 1) { finish(); return; } ses.i++; }
  sesKeep(); go(viewOf(curItem()));
}
export function finish() {
  if (!ses || ses.ended) return;
  // the mock exam ends (time, handing in, leaving) with options ticked and not confirmed: they count, as on paper
  if (ses.mode === 'exam' && !ses.answered && ses.picked.size) record();
  ses.ended = true; S.sesCur = null;
  if (ses.mode === 'exam') { const tot = ses.items.length, ok = ses.results.filter(r => r.ok).length; const X = examCfg();
    // real grading: a wrong answer costs 1/(number of options), or a fixed fraction (exam: { penalty: 1/3 }); blank is 0
    const cost = q => typeof X.penalty === 'number' ? X.penalty : 1 / q.o.length;
    const pen = X.penalty ? ses.results.filter(r => !r.ok && !r.skipped).reduce((a, r) => a + cost(BYID[r.id]), 0) : 0;
    ses.penalty = pen; ses.grade = Math.max(0, Math.round((ok - pen) / tot * 200) / 10); ses.rawGrade = Math.round(ok / tot * 200) / 10;
    if (X.partial) { ses.half = ses.results.filter(isHalf).length; ses.grade = ses.rawGrade = examPartial(ses.items, ses.results); }
    const g = ses.results.filter(r => r.ok).reduce((a, r) => a + XP[BYID[r.id].l], 0); S.xp += g; ses.xp = g; examKeep(ses); }
  if (ses.mode === 'theme' && ses.theme && ses.i >= ses.items.length - 1) themeFinish(ses);   // to the end: the theme is reviewed
  if (ses.mode === 'route' && ses.stop) { if (!S.route) S.route = {}; S.route[ses.stop] = Date.now(); }
  S.rounds++; S.sessions.push({ m: ses.mode, d: Date.now(), n: ses.results.length, ok: ses.results.filter(r => r.ok).length }); if (S.sessions.length > 400) S.sessions = S.sessions.slice(-400);
  { const nl = new Set(ses.items.slice(0, ses.i + 1).filter(x => x.kind === 'lesson').map(x => x.id)).size, key = ses.planKey || (ses.mode === 'skill' ? 'skill:' + ses.skill : ses.mode === 'level' ? 'level:' + ses.level : ses.mode === 'route' ? 'route:' + ses.stop : ses.mode) + (!ses.planKey && noCalcNow() && ['skill', 'level', 'review', 'reviewExam'].includes(ses.mode) ? ':np' : '');   // as the plan names it without paper
    planLog(key, Date.now() - ses.startedAt, ses.results.length + 2 * nl, 0, ses.mode === 'exam'); }
  save(); go('results');
}
