import { TRAIN_CLEAR } from '../domain/constants.js';
import { dayMix, daysSince } from '../domain/dates.js';
import { isReserved } from '../domain/questions.js';
import { basePool } from './catalog.js';
import { go, renderView, toast } from './navigation.js';
import { planLog, planToday } from './pace.js';
import { activeTopics, inTopics } from './scope.js';
import { start } from './session.js';
import { peek, st } from './stats.js';
import { BANK, LESSONS, S, save } from './store.js';

/* ---------- DAILY REVIEW: "Aquecimento" and "Resumo de hoje" ----------
   Two small, optional extras around the plan. They never enter the plan list, never count in the pace and never show
   as a debt: skipping one leaves nothing behind.
   - Aquecimento (start of the day): at most WARM_N questions answered right on earlier days, due again by their box
     (WARM_GAP days), the least known first. No calculations: it should take no effort to start. Whatever is not
     picked just waits; the number shown never grows past WARM_N.
   - Resumo de hoje (end of the day): at most RECAP_N things from today: the key line of lessons seen today, then the
     questions answered today, the ones answered wrong first.
   Each one can be read (question, then "Ver solução") or done (a normal session). Reading never raises a box:
   "Não sabia" brings the question back tomorrow, "Sabia" only spaces it out in the warm-up (S.warmK[id] counts the
   "Sabia" in a row, local only, and adds to the box when choosing the gap). Among the questions due, the order is
   mixed each day, so the warm-up does not keep showing the same few. Done today: S.today.did has 'warm'/'recap'; S.today.rd lists the questions only read today (local, not in the key). */
const WARM_N = 3, RECAP_N = 5, RECAP_LES = 2, WARM_GAP = [1, 1, 3, 7, 14, 30];
export const rcDone = k => planToday().did.includes(k);
const warmK = id => (S.warmK && S.warmK[id]) || 0;
const warmLvl = q => Math.min(5, peek(q.id).box + warmK(q.id));
export function warmPool() {
  return basePool().filter(q => { const s = peek(q.id);
    if (!s.c || !s.last || q.calc || q.ch || q.code) return false;
    if (s.w && s.box < TRAIN_CLEAR) return false;   // still a mistake: the mistakes task has it
    const d = daysSince(s.last); return d >= 1 && d >= WARM_GAP[warmLvl(q)]; })
    .sort((a, b) => warmLvl(a) - warmLvl(b) || dayMix(a.id) - dayMix(b.id)).slice(0, WARM_N);
}
export function recapItems() {
  const les = LESSONS.filter(l => S.seenL && S.seenL[l.id] && daysSince(S.seenL[l.id]) === 0 && l.key && activeTopics().includes(l.t)).slice(0, RECAP_LES).map(l => ({ kind: 'les', id: l.id }));
  const wrongNow = q => { const s = peek(q.id); return s.w > 0 && s.box === 0; };
  const rd = planToday().rd || [];   // only read today (in the warm-up), not done: not part of today's work
  const qs = BANK.filter(q => inTopics(q) && !isReserved(q) && !rd.includes(q.id) && peek(q.id).last && daysSince(peek(q.id).last) === 0)
    .sort((a, b) => wrongNow(b) - wrongNow(a) || peek(b.id).last - peek(a.id).last).map(q => ({ kind: 'q', id: q.id }));
  return les.concat(qs).slice(0, RECAP_N);
}
export const rcMode = k => (S.settings.rc && S.settings.rc[k]) || (k === 'warm' ? 'do' : 'read');
// read mode: its own small screen; do mode: a normal session with these questions
export let rc = null;
export function rcStart(k, m) {
  if (!S.settings.rc) S.settings.rc = {}; S.settings.rc[k] = m;
  const items = k === 'warm' ? warmPool().map(q => ({ kind: 'q', id: q.id })) : recapItems();
  if (!items.length) { toast('Nada para rever agora.'); return; }
  if (m === 'do') { const ids = items.filter(x => x.kind === 'q').map(x => x.id); if (!ids.length) { rc = { k, items, i: 0, shown: false, t0: Date.now() }; go('recap'); return; }
    start(k, { ids, planKey: k }); return; }
  rc = { k, items, i: 0, shown: false, t0: Date.now() }; save(); go('recap');
}
export function rcSkip(k) { const td = planToday(); if (!td.did.includes(k)) td.did.push(k); save(); renderView(); }
export function rcNext(rate) {
  const it = rc.items[rc.i];
  if (it.kind === 'q' && rate) { const s = st(it.id), td = planToday(); if (!td.rd) td.rd = []; if (!td.rd.includes(it.id)) td.rd.push(it.id);
    if (!S.warmK) S.warmK = {};
    if (rate === 'no') { s.box = Math.min(s.box, 1); s.last = Date.now(); delete S.warmK[it.id]; }   // back tomorrow, to be done
    else { s.last = Date.now(); if (rc.k === 'warm') S.warmK[it.id] = warmK(it.id) + 1; } }        // known: a longer gap each time
  rc.i++; rc.shown = false;
  if (rc.i >= rc.items.length) { planLog(rc.k, Date.now() - rc.t0, rc.items.length, 0, true); rc.done = true; }
  save(); go('recap');
}
