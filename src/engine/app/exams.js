import { isReserved, makeItem } from '../domain/questions.js';
import { shuffle } from '../domain/random.js';
import { basePool, freshReserved, pick, skillOf, skillQs, trainPool } from './catalog.js';
import { learnItems, lesSec } from './learn.js';
import { qSec } from './pace.js';
import { examCfg, inTopics, noCalcNow, partTopics, shown, withPaper } from './scope.js';
import { st } from './stats.js';
import { BANK, BYID, C, LBYID, LESSONS, S, SKBYID, SKILLS, TOPICS } from './store.js';

export function buildExam() {
  // 1) unseen reserved questions, spread over the exam types (app/exams.js); 2) fill with the usual level mix from training; 3) reserved ones already seen
  const EXAM_N = examCfg().n;
  let qs = examSpread(freshReserved(), EXAM_N);
  const used = new Set(qs.map(q => q.id));
  if (qs.length < EXAM_N) {
    const tp = trainPool().filter(q => !used.has(q.id)); const by = (l, n) => pick(tp.filter(q => q.l === l), n);
    const r = EXAM_N / 20; const mix = shuffle([...by(2, Math.ceil(7 * r)), ...by(3, Math.ceil(8 * r)), ...by(4, Math.ceil(5 * r))]).slice(0, EXAM_N - qs.length);
    mix.forEach(q => used.add(q.id)); qs = qs.concat(mix);
  }
  if (qs.length < EXAM_N) qs = qs.concat(shuffle(BANK.filter(q => inTopics(q) && isReserved(q) && !used.has(q.id))).slice(0, EXAM_N - qs.length));
  return shuffle(qs);
}
/* ---------- MOCK EXAMS: which questions, the ones already done, and the themes to review ----------
   - Choice (examSpread): reserved questions, spread over the exam problem types. One per type, the types that came up
     in more past exams first, then a second round, so one mock exam never asks the same thing four times.
   - Done (S.exams, newest last, EX_KEEP at most): the whole exam is kept, as it was asked, to be read again question by
     question. Local only, like S.sessions: it is not in the progress key.
     { d: end time, part, n, g: grade, r: grade without the penalty, ms, q: [[id, option order, picked, state]] }
     state: EX_KO wrong, EX_OK right, EX_BLANK left blank, EX_LATE never reached (time ran out or handed in early),
     EX_HALF worth half (a course with partial credit).
   - Themes: a mistake rarely comes alone, so each one sends its whole theme to review: the theory (the lesson of the
     mistake first) and questions of the theme other than the ones of the exam. Those come back apart, in "Erros de exame",
     the wrong ones and the ones left blank.
     A theme is the question's exam type ('k:<skill>') or, without one, the topic of its lesson ('t:<topic>').
     It is open while the last mock exam that asked it has a mistake in it and it was not reviewed since (S.themes[key]).
     Reviewed without calculations ("Sem papel", "Só teoria") a theme that has some is only half done (S.themes[key + ':np']):
     it leaves the plan until there is paper, and then comes back with just its calculations. */
export const EX_KEEP = 12, EX_KO = 0, EX_OK = 1, EX_BLANK = 2, EX_LATE = 3, EX_HALF = 4;
export const TH_LES = 3, TH_Q = 5, TH_SHOW = 4;   // lessons and questions in one theme session; themes listed before "ver mais"
export const themeOf = q => { const k = skillOf(q); if (k && SKBYID[k]) return 'k:' + k; const L = LBYID[q.les]; return 't:' + (L && TOPICS[L.t] ? L.t : q.t); };
export const themeSkill = key => key.startsWith('k:') ? SKBYID[key.slice(2)] : null;
const themeTopic = key => { const s = themeSkill(key); return s ? s.t : key.slice(2); };
export const themeName = key => { const s = themeSkill(key), T = TOPICS[themeTopic(key)]; return s ? s.label : T ? T.label || T.short : ''; };
// n questions spread over the types: a random order where a type seen in more past exams tends to come first
function examSpread(qs, n) {
  if (!SKILLS.length) return shuffle(qs).slice(0, n);
  const by = {}; shuffle(qs).forEach(q => { const k = themeOf(q); (by[k] = by[k] || []).push(q); });
  const w = k => { const s = themeSkill(k); return Math.max(1, ((s && s.seen) || []).length); };
  const order = Object.keys(by).map(k => [-Math.log(1 - Math.random()) / w(k), k]).sort((a, b) => a[0] - b[0]).map(x => by[x[1]]);
  const out = []; for (let r = 0; out.length < n && order.some(a => a[r]); r++) order.forEach(a => { if (a[r] && out.length < n) out.push(a[r]); });
  return out;
}
export const isHalf = r => { if (r.ok || r.skipped) return false; const q = BYID[r.id], right = Array.isArray(q.a) ? q.a : [q.a], p = r.picked || [];
  return p.length < q.o.length && p.some(oi => right.includes(oi)); };
export function examPartial(items, results) {
  const X = examCfg(), w = i => i < (X.heavy || 0) ? 2 : 1; let pts = 0, max = 0;
  items.forEach((it, i) => { const r = results.find(y => y.item === it); max += w(i); if (r) pts += w(i) * (r.ok ? 1 : isHalf(r) ? .5 : 0); });
  return max ? Math.round(pts / max * 200) / 10 : 0;
}
export function examKeep(ses) {
  if (!ses.results.length) return;   // handed in without a look: nothing to review, and its questions stay new
  ses.results.filter(r => r.skipped).forEach(r => { const s = st(r.id); s.ew++; s.eb = 0; s.last = Date.now(); });   // a blank goes to "Erros de exame" too
  const rec = { d: Date.now(), part: S.settings.part, n: ses.items.length, g: ses.grade, r: ses.rawGrade, ms: Date.now() - ses.startedAt,
    q: ses.items.map(it => { const r = ses.results.find(x => x.item === it); return [it.id, it.order, r ? r.picked || [] : [], !r ? EX_LATE : r.skipped ? EX_BLANK : r.ok ? EX_OK : examCfg().partial && isHalf(r) ? EX_HALF : EX_KO]; }) };
  S.exams = [...(S.exams || []), rec].slice(-EX_KEEP);
  ses.rec = rec.d;
}
// an exam by its end time; questions that no longer exist (a removed pack) are left out
export const examRec = d => (S.exams || []).find(x => x.d === d) || null;
const examQs = rec => rec.q.filter(x => BYID[x[0]]);
export const examCount = (rec, s) => rec.q.filter(x => x[3] === s).length;
export const examDate = d => new Date(d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) + ', ' + new Date(d).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
export const examPartName = rec => { const p = (C.parts || []).find(x => x.id === rec.part); return p ? p.label : ''; };
/* ---------- themes ---------- */
// the themes of one exam with a mistake or a blank: [{ key, miss, n, les: lessons of the mistakes }], the heaviest first
export function examThemes(rec) {
  const by = {};
  examQs(rec).forEach(([id, , , s]) => { if (s === EX_LATE) return; const q = BYID[id], key = themeOf(q), x = by[key] = by[key] || { key, d: rec.d, miss: 0, n: 0, les: [], ids: [] };
    x.n++; x.ids.push(id); if (s !== EX_OK) { x.miss++; if (q.les && LBYID[q.les] && !x.les.includes(q.les)) x.les.push(q.les); } });
  const w = x => { const s = themeSkill(x.key); return x.miss * Math.max(1, ((s && s.seen) || []).length); };
  return Object.values(by).filter(x => x.miss && (themeLes(x).length || themePool(x).length)).sort((a, b) => w(b) - w(a));
}
// C.typesLate: the course got its exam types after people had done mock exams in it, and their reviews are under the topic
export const themeDone = (key, d) => { const M = S.themes || {}; if ((M[key] || 0) > d) return true;
  if (!C.typesLate || !key.startsWith('k:')) return false;
  const np = key.endsWith(':np') ? ':np' : '', t = themeTopic(np ? key.slice(0, -3) : key); return (M['t:' + t + np] || 0) > d; };
export const themeHalf = (key, d) => !themeDone(key, d) && themeDone(key + ':np', d);   // only the calculations are left
// the plan's name for a session: the exam in it, so a theme missed again the same day is a new task
export const themeKey = x => `theme:${x.key}:${x.d}${noCalcNow() ? ':np' : ''}`;
// a session that reached its end. Its plan key says which exam, and whether it was made without calculations: then the theme
// stays half done if it has any to do (with none left, it would come back empty)
export function themeFinish(ses) {
  const m = String(ses.planKey).match(/:(\d+)(:np)?$/) || [], rec = examRec(+m[1]), x = m[2] && rec && examThemes(rec).find(y => y.key === ses.theme);
  const half = !!x && withPaper(() => themePool(x).some(q => q.calc));
  if (!S.themes) S.themes = {}; S.themes[ses.theme + (half ? ':np' : '')] = Date.now();
}
// what is still to review, over the exams kept: only the last exam that asked a theme counts for it
export function openThemes() {
  const pt = partTopics(), seen = new Set(), out = [];
  [...(S.exams || [])].reverse().forEach(rec => {
    examThemes(rec).forEach(x => { if (!seen.has(x.key) && !themeDone(x.key, rec.d) && !(noCalcNow() && themeHalf(x.key, rec.d)) && pt.includes(themeTopic(x.key)) && TOPICS[themeTopic(x.key)]) out.push(x); });
    examQs(rec).forEach(x => { if (x[3] !== EX_LATE) seen.add(themeOf(BYID[x[0]])); });
  });
  return out;
}
// the lessons of a theme session: the ones of the mistakes, then the rest of the type; and the questions it can use
const themeLes = x => { const s = themeSkill(x.key); return [...new Set([...x.les, ...((s && s.les) || [])])].filter(id => LBYID[id]).slice(0, TH_LES).sort((a, b) => LESSONS.indexOf(LBYID[a]) - LESSONS.indexOf(LBYID[b])); };
function themePool(x) {
  const s = themeSkill(x.key), les = themeLes(x);
  const qs = s ? skillQs(s.id) : basePool().filter(q => themeOf(q) === x.key && (!les.length || les.includes(q.les)));
  // a step of a long problem stays with its problem
  return qs.filter(q => shown(q) && !q.ch && !x.ids.includes(q.id) && (!themeHalf(x.key, x.d) || q.calc));
}
export function themeItems(x) {
  const items = themeHalf(x.key, x.d) ? [] : themeLes(x).flatMap(id => learnItems(LBYID[id])).filter(it => it.kind !== 'q' || (shown(BYID[it.id]) && !x.ids.includes(it.id)));
  const used = new Set(items.filter(it => it.kind === 'q').map(it => it.id));
  return items.concat(pick(themePool(x).filter(q => !used.has(q.id)), TH_Q).sort((a, b) => a.l - b.l).map(makeItem));
}
// for the plan: reading and questions, in seconds
export const themeWork = x => { const w = lesSec(themeHalf(x.key, x.d) ? [] : themeLes(x)); return { fl: w.fl, fq: w.fq + qSec(themePool(x).slice(0, TH_Q)) }; };
export const themeWhy = x => themeHalf(x.key, x.d) ? 'Faltam as contas.' : `Falhaste ${x.miss} de ${x.n} no exame simulado.`;
