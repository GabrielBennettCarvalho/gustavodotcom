import { EXAM_CLEAR, TRAIN_CLEAR, UNLOCK } from '../domain/constants.js';
import { isReserved, PAST_RE, pastKey } from '../domain/questions.js';
import { shuffle } from '../domain/random.js';
import { activeTopics, calcMode, hasCalc, inTopics, partTopics, shown } from './scope.js';
import { fresh, peek } from './stats.js';
import { BANK, C, G, LES2SK, LEVELS, S, SKBYID, SKILLS, TOPICS } from './store.js';

/* ---------- exam problem types, readiness, priority ----------
   C.skills lists the kinds of problem the exams ask. A question belongs to one, through its lesson
   (skill.les) or its own "k" (k: '' means none). Priority questions: their type came up in a past exam,
   or they come from one (src), or their type is marked core (base matter the exams rely on). The others are supplementary. A course without skills: all are priority. */
export const skillOf = q => q.k !== undefined ? (q.k || null) : (LES2SK[q.les] || null);
export const isCore = q => { if (!SKILLS.length || q.origin !== 'base' || PAST_RE.test(q.src || '')) return true; const s = SKBYID[skillOf(q)]; return !!(s && (s.core || (s.seen && s.seen.length))); };
export const basePool = () => BANK.filter(q => inTopics(q) && !isReserved(q));
export const trainPool = () => basePool().filter(isCore);
export const suppPool = () => basePool().filter(q => !isCore(q));
export const skillQs = k => BANK.filter(q => skillOf(q) === k && !isReserved(q) && q.origin === 'base');
export const partSkills = () => { const pt = partTopics(); return SKILLS.filter(s => pt.includes(s.t)); };
// The past exams that count now: the chosen part's, or the whole course's
export const pastList = () => { const p = (C.parts || []).find(x => x.id === S.settings.part); return (p && p.past) || C.past || []; };
// Course order of a problem type: its topic's place in the course, then its place in C.skills
export const skillAt = s => Object.keys(TOPICS).indexOf(s.t) * 1000 + SKILLS.indexOf(s);
// Past exams: questions grouped by their source, in the exam's order (steps of a problem stay together)
export function pastGroups() {
  const pt = partTopics(), by = {};
  BANK.forEach(q => { const k = pastKey(q.src); if (k && pt.includes(q.t)) (by[k] = by[k] || []).push(q); });
  const item = q => String(q.src).slice(pastKey(q.src).length);
  Object.values(by).forEach(a => a.sort((x, y) => item(x).localeCompare(item(y), 'pt', { numeric: true }) || String(x.ch || x.id).localeCompare(String(y.ch || y.id)) || parseInt(x.step || 0) - parseInt(y.step || 0)));
  const yr = k => { const m = k.match(/(\d{4})\/\d{2}/); return m ? +m[1] : 0; }, order = pastList();
  return Object.keys(by).sort((a, b) => (order.includes(a) && order.includes(b) ? order.indexOf(a) - order.indexOf(b) : 0) || yr(b) - yr(a) || a.localeCompare(b, 'pt', { numeric: true })).map(k => ({ key: k, qs: by[k] }));
}
export function mastery(level, topics = activeTopics(), m = calcMode()) {
  const qs = BANK.filter(q => q.l === level && topics.includes(q.t) && shown(q, m) && !isReserved(q) && isCore(q)); if (!qs.length) return { pct: 0, done: 0, total: 0 };
  const done = qs.filter(q => peek(q.id).c > 0).length; return { pct: done / qs.length, done, total: qs.length };
}
// the questions mastery() still counts as not done
export const levelLeft = (level, topics = activeTopics(), m = calcMode()) => BANK.filter(q => q.l === level && topics.includes(q.t) && shown(q, m) && !isReserved(q) && isCore(q) && !(peek(q.id).c > 0));
// Unlocked in mode m: the previous level shown in m is UNLOCK done; a level with nothing shown in m doesn't block
// (in "Só contas" level 1 usually has no calculations, so level 2 opens straight away).
function unlockedIn(level, m) { if (level === 1) return true; const p = mastery(level - 1, activeTopics(), m); return p.total ? p.pct >= UNLOCK : unlockedIn(level - 1, m); }
// A level stays open when the switch changes: what you passed with theory only (or with everything) still counts.
export function unlocked(level) {
  if (level === 1 || S.settings.unlockAll) return true;
  return unlockedIn(level, calcMode()) || (hasCalc() && (unlockedIn(level, 'all') || unlockedIn(level, 'theory')));
}
// For the rounds of one topic: the level is open in the course, or the level before it is UNLOCK done in that topic
export function openInTopic(level, t) { if (unlocked(level)) return true; const m = mastery(level - 1, [t]); return m.total ? m.pct >= UNLOCK : openInTopic(level - 1, t); }
export function topLevel() { let t = 1; for (const L of LEVELS) if (unlocked(L.n)) t = L.n; return t; }
export const reviewPool = () => basePool().filter(q => peek(q.id).w > 0 && peek(q.id).box < TRAIN_CLEAR).sort((a, b) => peek(a.id).box - peek(b.id).box || peek(a.id).last - peek(b.id).last);
export const examReviewPool = () => BANK.filter(q => inTopics(q) && peek(q.id).ew > 0 && peek(q.id).eb < EXAM_CLEAR).sort((a, b) => peek(a.id).eb - peek(b.id).eb || peek(a.id).last - peek(b.id).last);
export const freshReserved = () => { const asked = examAsked(); return BANK.filter(q => inTopics(q) && isReserved(q) && fresh(q) && !asked.has(q.id)); };
// skipped questions wait here (ignoring "Só teoria": you skipped them to do later with paper)
export const skippedPool = () => BANK.filter(q => S.skipped && S.skipped[q.id] && activeTopics().includes(q.t)).sort((a, b) => S.skipped[a.id] - S.skipped[b.id]);
export function pick(pool, n) { // unseen first, then weakest, randomized within bands
  const bands = [[], [], []]; pool.forEach(q => { const s = peek(q.id); if (!s.c && !s.w && !s.ew) bands[0].push(q); else if (s.box < 2) bands[1].push(q); else bands[2].push(q); });
  return bands.flatMap(b => shuffle(b)).slice(0, n);
}
export function courseProgress(c) {
  const st_ = (G.c[c.id] && G.c[c.id].stats) || {}; const qs = c.questions.filter(q => !isReserved(q));
  const done = qs.filter(q => st_[q.id] && st_[q.id].c > 0).length; return { done, total: qs.length, xp: (G.c[c.id] && G.c[c.id].xp) || 0 };
}
export const extraApi = () => ({ pool: trainPool(), pick, topLevel, peek, inTopics, LEVELS, BANK });
/* ---------- EXAM ROUTE: the exam, part by part ----------
   course.route = { title, desc, stops: [{ id, part, title, pts, brief, drillIntro, lessons: [ids], topics: [t], drill }] }
   A stop: briefing (what this part of the exam asks) → each lesson followed by its exercises → a round "as in the exam". */
const stopQs = x => BANK.filter(q => !isReserved(q) && shown(q) && (x.lessons || []).includes(q.les));
export function routeProgress(x) { const qs = stopQs(x); const done = qs.filter(q => peek(q.id).c > 0).length; return { done, total: qs.length, pct: qs.length ? done / qs.length : 0 }; }
/* ---------- keeping a finished mock exam ---------- */
// asked in an exam that is kept: its page shows the answers, so these are not new any more, even if left blank or never reached
const examAsked = () => new Set((S.exams || []).flatMap(rec => rec.q.map(x => x[0])));
