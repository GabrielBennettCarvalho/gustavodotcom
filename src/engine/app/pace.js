import { todayStr } from '../domain/dates.js';
import { heavy, lessonCards } from '../domain/questions.js';
import { pbNominal } from '../domain/typed.js';
import { examCfg } from './scope.js';
import { BYID, LBYID, S } from './store.js';

/* How long things take this student: the pace measured on every answer and every card, and the work left turned into ranges
   of minutes. The plan (plan.js) is built on it; S.pace and S.today are described there. */
export const PLAN_UNIT = 45, PLAN_MIN = [15, 30, 45, 60], LEARN_MAX = 3;   // at most 3 lessons in one sitting
const PLAN_Q = 40, LES_WPS = 2, ERR0 = 0.3;   // a theory question 40 s; reading 2 words a second; 30% wrong until measured
export const planToday = () => { if (!S.today || S.today.d !== todayStr()) S.today = { d: todayStr(), ms: 0, did: [] }; return S.today; };
const paceObj = () => { if (!S.pace) S.pace = { s: PLAN_UNIT, n: 0, pb: 1, pbn: 0 }; const P = S.pace;
  for (const [k, v] of [['q', PLAN_Q], ['qn', 0], ['h', 0], ['hn', 0], ['lr', 1], ['ln', 0]]) if (P[k] === undefined) P[k] = v; return P; };
const examPace = () => { const X = examCfg(); return X && X.min && X.n ? X.min * 60 / X.n : 150; };
const paceQ = () => (S.pace && S.pace.qn ? S.pace.q : PLAN_Q);
export const paceH = () => (S.pace && S.pace.hn ? S.pace.h : examPace());
export const paceL = () => (S.pace && S.pace.ln ? S.pace.lr : 1);
const paceSpread = () => (S.pace && (S.pace.qn || 0) + (S.pace.hn || 0) >= 10 ? [0.8, 1.25] : [0.6, 1.6]);
// the student's error rate in training, from their answers in this course (ERR0 until there are 20)
export function errRate() { let c = 0, w = 0; for (const id in S.stats) { const x = S.stats[id]; c += x.c || 0; w += x.w || 0; }
  return c + w >= 20 ? Math.min(0.6, Math.max(0.1, w / (c + w))) : ERR0; }
// seconds: questions by their kind; a lesson card by its words, at the student's reading pace
export const qSec = qs => qs.reduce((a, q) => a + (q ? (heavy(q) ? paceH() : paceQ()) : 0), 0);
const cardWords = (L, k) => { const cs = lessonCards(L), h = k ? (cs[k - 1] || '') : (L.html || '');
  return h.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length + ((!k || k === cs.length) && L.key ? 15 : 0); };
export const cardNominal = (L, k) => Math.max(15, cardWords(L, k) / LES_WPS);
export const secOf = w => w.fl + w.fq;
// After each card or answer: the time spent on it, for the student's pace. An idle tab (over 12 min) says nothing,
// and one slow answer counts as at most 3 times the current pace.
export function planSample(it, ms) {
  const x = ms / 1000; if (!it || x < 3 || x > 720) return;
  const P = paceObj(), wt = n => Math.max(0.15, 1 / (n + 2)), mix = (v, n, d, y) => (n ? v : d) * (1 - wt(n)) + y * wt(n);
  if (it.kind === 'lesson') { const L = LBYID[it.id]; if (!L) return; const r = x / cardNominal(L, it.card); if (r < 0.1 || r > 8) return; P.lr = mix(P.lr, P.ln, 1, r); P.ln++; return; }
  if (it.kind !== 'q') return; const q = BYID[it.id]; if (!q) return;
  if (heavy(q)) { P.h = mix(P.h, P.hn, examPace(), Math.min(x, 3 * paceH())); P.hn++; }
  else { P.q = mix(P.q, P.qn, PLAN_Q, Math.min(x, 3 * paceQ())); P.qn++; }
}
export const pbMin = p => pbNominal(p) * ((S.pace && S.pace.pbn) ? S.pace.pb : 1);
export const taskMin = t => t.min !== undefined ? t.min : t.sec / 60;
export function minRange(m) {
  const [a, b] = paceSpread(), r = v => m > 20 ? Math.round(v / 5) * 5 : Math.round(v);
  const lo = Math.max(1, r(m * a)), hi = Math.max(lo + 1, r(m * b));
  return `${lo}–${hi} min`;
}
// a total as a range: "6–9 h", or "40–60 min" when short
export function hoursRange(m) {
  const [a, b] = paceSpread(), lo = m * a, hi = m * b, h = v => String(Math.max(0.5, Math.round(v / 30) / 2)).replace('.', ',');
  if (hi < 90) { const l = Math.max(5, Math.round(lo / 5) * 5); return `${l}–${Math.max(l + 5, Math.round(hi / 5) * 5)} min`; }
  return h(lo) === h(hi) ? `${h(lo)} h` : `${h(lo)}–${h(hi)} h`;
}
// minutes a day as a range, rounded to 5
export function perDayRange(m) { const [a, b] = paceSpread(), l = Math.max(5, Math.round(m * a / 5) * 5); return `${l}–${Math.max(l + 5, Math.round(m * b / 5) * 5)} min`; }
// After a session: time studied today, what was done, and the student's pace.
// noPace: the mock exam is timed, so it counts as time studied but says nothing about the student's own pace
export function planLog(key, ms, units, nominal, noPace) {
  const td = planToday(), P = paceObj(), t = Math.min(ms, Math.max(5, units || 5) * 240e3);   // an idle tab doesn't count beyond 4 min a unit
  td.ms += t; if (key && !td.did.includes(key)) td.did.push(key);
  if (noPace) return;
  // a key problem: its time against its nominal time (questions and lessons are timed one by one, in planSample)
  if (nominal) { const r = t / 60000 / nominal; if (r > 0.2 && r < 5) { P.pb = P.pbn ? P.pb * 0.7 + r * 0.3 : r; P.pbn++; } }
}
