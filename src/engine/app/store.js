import { CALC_MODES, DEFAULT_LEVELS } from '../domain/constants.js';
import { storage } from './ports.js';

/* ===== Estudo IST — engine =====
   Shared by every course: course menu, levels, standard modes
   (Learn, Review, Mock exam, Library) and progress storage.
   Content and extra sections come from each course (src/courses/<id>).
   UI text is in Portuguese on purpose: the students are. */
export const REG = STUDY;
export const LS_KEY = 'estudo-ist-v2', LS_PACKS = 'estudo-ist-packs-v2';
const LEGACY = { state: 'ams-treino-v1', packs: 'ams-treino-packs-v1', course: 'ams' };
export const ls = { get(k) { try { return JSON.parse(storage.read(k) || 'null'); } catch { return null; } }, set(k, v) { storage.write(k, JSON.stringify(v)); } };
/* ---------- state ----------
   G holds everything; S points at the open course's slice (G.c[id]). */
export const blank = (topics = {}) => ({ stats: {}, notes: {}, xp: 0, skipped: {}, pins: {}, settings: { topics: Object.keys(topics), known: Object.keys(topics), unlockAll: false, testDate: '', calcMode: 'all', part: 'all', minDay: 30 }, rounds: 0, sessions: [], exams: [], themes: {}, route: {}, prob: { t: {}, con: {} }, today: { d: '', ms: 0, did: [] }, pace: { s: 45, n: 0, pb: 1, pbn: 0 }, seenL: {} });
export let G = null, packs = [];
// read once, when the app starts: the storage is plugged in by then
export function initStore() {
  G = ls.get(LS_KEY);
  if (!G || G.v !== 2) G = { v: 2, cur: null, c: {}, updatedAt: 0 };
  // Progress from the AMS-only version (same browser, same origin): merged once, even if this
  // version was opened before. Merging never overwrites what is already here.
  if (!G.legacyMerged) {
    const old = ls.get(LEGACY.state);
    if (old && old.stats && Object.keys(old.stats).length) {
      const s = old.settings || {};
      PROGRESS_KEY.merge(G, { courses: { [LEGACY.course]: { stats: old.stats, notes: old.notes || {}, xp: old.xp || 0, rounds: old.rounds || 0, testDate: s.testDate || '', unlockAll: !!s.unlockAll } } },
        () => ({ stats: {}, notes: {}, xp: 0, settings: {}, rounds: 0, sessions: [] }));
      if (!G.cur) G.cur = LEGACY.course;
    }
    G.legacyMerged = true; ls.set(LS_KEY, G);
  }
  packs = ls.get(LS_PACKS);
  if (!packs) { packs = (ls.get(LEGACY.packs) || []).map(p => Object.assign({ course: LEGACY.course }, p)); ls.set(LS_PACKS, packs); }
  packs.forEach(p => { if (!p.course && p.cadeira) p.course = p.cadeira; });   // packs saved by the first multi-course build
}
export let C = null, S = null, TOPICS = {}, LEVELS = DEFAULT_LEVELS;
export let BANK = [], BYID = {}, LESSONS = [], LBYID = {};
export let SKILLS = [], SKBYID = {}, LES2SK = {};   // the course's exam problem types (C.skills), by id and by lesson
export function openCourse(id) {
  C = REG.courses[id]; if (!C) return false;
  TOPICS = C.topics; LEVELS = C.levels || DEFAULT_LEVELS;
  if (!G.c[id]) G.c[id] = blank(TOPICS);
  S = G.c[id];
  const b = blank(TOPICS); for (const k in b) if (S[k] === undefined) S[k] = b[k];
  S.settings = Object.assign(b.settings, S.settings || {});
  // the old on/off "Só teoria" switch becomes the three-way calcMode
  if ('noCalc' in S.settings) { if (S.settings.noCalc) S.settings.calcMode = 'theory'; delete S.settings.noCalc; }
  if (!CALC_MODES.includes(S.settings.calcMode)) S.settings.calcMode = 'all';
  // new topics start enabled for people who already had progress
  const known = S.settings.known; Object.keys(TOPICS).forEach(k => { if (!known.includes(k)) { known.push(k); if (!S.settings.topics.includes(k)) S.settings.topics.push(k); } });
  S.settings.topics = S.settings.topics.filter(k => TOPICS[k]); if (!S.settings.topics.length) S.settings.topics = Object.keys(TOPICS);
  if (!(C.parts || []).some(p => p.id === S.settings.part && p.topics.length)) S.settings.part = 'all';
  SKILLS = C.skills || []; SKBYID = {}; LES2SK = {};
  SKILLS.forEach(s => { SKBYID[s.id] = s; (s.les || []).forEach(l => { LES2SK[l] = s.id; }); });
  G.cur = id; rebuildBank(); return true;
}
export function rebuildBank() {
  const seen = new Set(); BANK = []; BYID = {}; LESSONS = []; LBYID = {};
  const addL = (l, trusted) => { if (!l || !l.id || LBYID[l.id]) return; const x = Object.assign({}, l, { trusted }); LESSONS.push(x); LBYID[l.id] = x; };
  C.lessons.forEach(l => addL(l, true));
  const addQ = (q, origin) => { const v = validateQ(q); if (!v.ok) return; let id = q.id; while (seen.has(id)) id = id + '+'; seen.add(id); const x = Object.assign({}, q, { id, origin }); BANK.push(x); BYID[id] = x; };
  C.questions.forEach(q => addQ(q, 'base'));
  packs.filter(p => p.course === C.id).forEach(p => { (p.lessons || []).forEach(l => addL(l, false)); (p.questions || []).forEach(q => addQ(q, p.name || 'pacote')); });
}
export function validateQ(q) {
  if (!q || typeof q !== 'object') return { ok: false, why: 'não é um objeto' };
  if (!q.id || typeof q.id !== 'string') return { ok: false, why: 'falta "id" (texto)' };
  if (!TOPICS[q.t]) return { ok: false, why: `"t" tem de ser um de: ${Object.keys(TOPICS).join(', ')}` };
  if (![1, 2, 3, 4].includes(q.l)) return { ok: false, why: '"l" (nível) tem de ser 1, 2, 3 ou 4' };
  if (!q.q || typeof q.q !== 'string') return { ok: false, why: 'falta "q" (enunciado)' };
  if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 6 || q.o.some(o => typeof o !== 'string')) return { ok: false, why: '"o" tem de ser uma lista de 2 a 6 opções (texto)' };
  const ans = Array.isArray(q.a) ? q.a : [q.a];
  if (!ans.length || ans.some(i => !Number.isInteger(i) || i < 0 || i >= q.o.length)) return { ok: false, why: '"a" tem de ser o índice (0, 1, …) da opção certa, ou uma lista de índices' };
  if (!q.e || typeof q.e !== 'string') return { ok: false, why: 'falta "e" (explicação)' };
  return { ok: true };
}
export function save() { G.updatedAt = Date.now(); ls.set(LS_KEY, G); }

// starts the open course over, keeping its settings
export function resetCourse() { const keep = S.settings; G.c[C.id] = blank(TOPICS); G.c[C.id].settings = keep; openCourse(C.id); save(); }
