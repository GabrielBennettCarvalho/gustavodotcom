import { isReserved, lessonCards, makeItem } from '../domain/questions.js';
import { shuffle } from '../domain/random.js';
import { basePool, pick } from './catalog.js';
import { cardNominal, LEARN_MAX, paceL, qSec } from './pace.js';
import { shown } from './scope.js';
import { peek } from './stats.js';
import { BANK, BYID, LBYID, S, save } from './store.js';

export function routeItems(x) {
  const items = [{ kind: 'brief', stop: x.id, part: 'intro' }]; const used = new Set();
  const base = BANK.filter(q => !isReserved(q) && shown(q));
  (x.lessons || []).forEach(lid => { if (!LBYID[lid]) return; items.push({ kind: 'lesson', id: lid });
    const qs = base.filter(q => q.les === lid && !used.has(q.id));
    const ord = qs.sort((a, b) => a.l - b.l || peek(a.id).c - peek(b.id).c || Math.random() - .5);
    // one to check the idea, one a step up (a different level when there is one)
    const first = ord[0]; const second = first && (ord.find(q => q !== first && q.l > first.l) || ord[1]);
    [first, second].filter(Boolean).forEach(q => { used.add(q.id); items.push(makeItem(q)); }); });
  const n = x.drill === undefined ? 5 : x.drill;
  if (n) { const topics = x.topics || []; let dq = pick(base.filter(q => topics.includes(q.t) && q.l >= 3 && !used.has(q.id)), n);
    if (dq.length < n) dq = dq.concat(pick(base.filter(q => topics.includes(q.t) && q.l === 2 && !used.has(q.id) && !dq.includes(q)), n - dq.length));
    if (dq.length) { items.push({ kind: 'brief', stop: x.id, part: 'drill' }); shuffle(dq).forEach(q => items.push(makeItem(q))); } }
  return items;
}
export function learnItems(L) {
  const easy = (a, b) => a.l - b.l || peek(a.id).c - peek(b.id).c;
  const qs = basePool().filter(q => q.les === L.id && !q.ch).sort(easy), n = lessonCards(L).length;
  if (n < 2) return [{ kind: 'lesson', id: L.id }, ...basePool().filter(q => q.les === L.id).sort(easy).slice(0, 2).map(makeItem)];
  const items = [], used = new Set();
  for (let k = 1; k <= n; k++) {
    items.push({ kind: 'lesson', id: L.id, card: k, cards: n });
    const q = qs.find(x => x.card === k && shown(x)); if (q) { used.add(q.id); items.push(makeItem(q)); }
  }
  // recall: earlier cards first, one question per card, never the one just asked
  const left = qs.filter(x => x.card && x.card < n && !used.has(x.id) && shown(x)), rec = [];
  for (let k = 1; k < n && rec.length < 2; k++) { const q = left.find(x => x.card === k); if (q) rec.push(q); }
  left.forEach(x => { if (rec.length < 2 && !rec.includes(x)) rec.push(x); });
  rec.forEach(q => items.push(Object.assign(makeItem(q), { recall: true })));
  return items;
}
// work units of a lesson in Aprender (a question = 1, reading the lesson = 2), for the times in the plan
const learnUnits = L => 2 + learnItems(L).filter(x => x.kind === 'q').length;
// a lesson session: reading (fl) and its questions (fq), in seconds
export const lesSec = ids => ids.reduce((a, id) => { const L = LBYID[id]; if (!L) return a;
  learnItems(L).forEach(x => { if (x.kind === 'lesson') a.fl += cardNominal(L, x.card) * paceL(); else if (x.kind === 'q') a.fq += qSec([BYID[x.id]]); }); return a; }, { fl: 0, fq: 0 });
// one sitting of theory: up to LEARN_MAX lessons, fewer when they are long (about 12 minutes of work)
export const learnBatch = ids => { const out = []; let u = 0; for (const id of ids) { const x = learnUnits(LBYID[id]); if (out.length && (out.length >= LEARN_MAX || u + x > 16)) break; out.push(id); u += x; } return out; };

// The plan stops asking for theory already seen. A lesson in cards counts once its last card is reached.
export function seeLesson(L, whole) { if (!S.seenL) S.seenL = {}; if (whole && !S.seenL[L.id]) { S.seenL[L.id] = Date.now(); save(); } }
