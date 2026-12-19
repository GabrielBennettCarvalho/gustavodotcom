import { daysSince } from '../domain/dates.js';
import { go, toast, view } from './navigation.js';
import { planLog, planToday } from './pace.js';
import { readiness } from './readiness.js';
import { noPaper, partTopics } from './scope.js';
import { dropSession } from './session.js';
import { C, S, save, SKBYID, TOPICS } from './store.js';

/* ---------- OPEN QUESTIONS ("Perguntas abertas") ----------
   Written answers, for exams that have them. The student answers here or on paper, opens the worked answer and ticks what
   theirs has, point by point, the way it would be marked. Generic: a course only supplies STUDY.opens(id, [{
     id, t (topic), skill, title, src, pts (points in the exam), min (minutes), calc, paper (it asks for a drawing),
     q (statement), tbl: { h: [head], r: [[cells]] }, d (diagram), rub: [what is marked], m (worked answer), dm (its diagram) }]).
   In the plan, one a day at most: the open question of a type comes once that type is ready. Done with OP_PASS of the
   points, and it stays done: looking at it again never takes it back. Below that it comes back on another day.
   S.open = { id: { d: when, ok: points had, of, tk: the points ticked, txt: the answer written here } }. The progress key
   carries when and how many points (op); the text and which points stay on this device. */
const OP_PASS = 0.6;
const opAll = () => C.opens || [];
export const opList = () => { const pt = partTopics(), K = Object.keys(TOPICS); return opAll().filter(o => pt.includes(o.t)).sort((a, b) => K.indexOf(a.t) - K.indexOf(b.t)); };   // in the course's order
export const opById = id => opAll().find(o => o.id === id);
export const opRec = o => (S.open || {})[o.id];
export const opDone = o => { const r = opRec(o); return !!(r && r.d && r.ok >= Math.ceil(r.of * OP_PASS)); };
export const opDue = o => { const r = opRec(o); return !opDone(o) && !(r && r.d && daysSince(r.d) === 0); };
const opMin = o => o.min || 8;
// for the plan: the next one whose type is ready, unless one was done today (np: without calculations; without paper, no drawing either)
export function opTask(np) {
  if (planToday().did.some(k => k.startsWith('open:'))) return null;
  const o = opList().filter(x => opDue(x) && !(np && x.calc) && !(x.paper && noPaper()) && (!SKBYID[x.skill] || readiness(x.skill).state === 'ready'))[0];
  return o ? { key: 'open:' + o.id, kind: 'open', id: o.id, label: `Pergunta aberta: ${o.title}`, why: 'Por escrito.', min: opMin(o), fq: 0, fl: 0 } : null;
}
// minutes still ahead, for the pace
export const opLeft = () => opList().filter(o => !opDone(o)).reduce((a, o) => a + opMin(o), 0);
export function opStart(id, planKey) { dropSession(); go('open', { id, planKey: planKey || null, shown: false, tick: opDone(opById(id)) ? (opRec(opById(id)).tk || []) : [], t0: Date.now() }); }   // one already done opens with its points ticked
export function opSave() {
  const o = opById(view.id); if (!o) return; if (!S.open) S.open = {};
  const was = S.open[o.id], tk = view.tick || [], keep = opDone(o) && was.of === o.rub.length && was.ok > tk.length;   // the best result stays
  S.open[o.id] = Object.assign({}, was, { d: Date.now(), of: o.rub.length }, keep ? {} : { ok: tk.length, tk });
  planLog('open:' + o.id, Date.now() - view.t0, 2, 0, true); save();
  const k = view.planKey, ok = opDone(o); go(k ? 'home' : 'opens'); toast(ok ? 'Guardado.' : 'Guardado. Volta noutro dia.');
}

// keeps what was written, without marking it
export function opKeep(o, txt) {
  if (!S.open) S.open = {}; const r = S.open[o.id]; if (!r && !txt.trim()) return;
  S.open[o.id] = Object.assign({ ok: 0, of: o.rub.length }, r, { txt: txt.slice(0, 4000) }); save();
}
