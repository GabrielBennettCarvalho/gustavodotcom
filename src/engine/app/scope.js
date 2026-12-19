import { EXAM_MIN, EXAM_N } from '../domain/constants.js';
import { storage } from './ports.js';
import { BANK, C, S, TOPICS } from './store.js';

// calcMode: 'all' everything · 'theory' hides calc questions ("Só teoria") · 'math' only calc questions ("Só contas")
/* "Sem papel": on the bus or a treadmill, no pen at hand. It is "Só teoria" kept on this device only, for every course,
   outside the progress key: the same student has paper at the desk and not on the bus.
   Without calculations (either one), the Hoje plan changes too: no key problems, no mock exam, types train only their
   questions without calculations. The pace still counts them all. */
const LS_NOPAPER = 'estudo-ist-nopaper';
let noPaperDev = null, paperForce = 0;
// a course with diagrams to draw on paper (app/builds.js) has the switch too, even without calculations
export const noPaper = () => { if (noPaperDev === null) noPaperDev = storage.read(LS_NOPAPER) === '1'; return noPaperDev && (hasCalc() || bdAll().length > 0); };
export function setNoPaper(on) { noPaperDev = !!on; storage.write(LS_NOPAPER, on ? '1' : '0'); }
// f with everything shown: the plan's pace counts the calculations even when they are hidden now
export function withPaper(f) { paperForce++; try { return f(); } finally { paperForce--; } }
export const calcMode = () => !hasCalc() || paperForce ? 'all' : noPaper() ? 'theory' : S.settings.calcMode;
// no calculations right now: "Sem papel" on this device, or "Só teoria" chosen
export const noCalcNow = () => calcMode() === 'theory';
export const shown = (q, m = calcMode()) => m === 'all' || (m === 'theory' ? !q.calc : !!q.calc);
// Parts (C.parts): 1.º teste, 2.º teste… Picking one limits every mode to its topics; 'all' is the whole course.
export const curPart = () => (C.parts || []).find(x => x.id === S.settings.part) || null;
export const partTopics = () => { const p = curPart(); return p ? p.topics : Object.keys(TOPICS); };
// what the student is preparing for: "o 2.º teste" with a part chosen, "o exame" otherwise
export const forWhat = () => { const p = curPart(); return p ? `o ${p.label}` : 'o exame'; };
export const activeTopics = () => { const pt = partTopics(); return S.settings.topics.filter(k => pt.includes(k)); };
export const inTopics = q => activeTopics().includes(q.t) && shown(q);
export const hasCalc = () => BANK.some(q => q.calc);
// a part (1.º teste, 2.º teste…) can have its own rules: parts[].exam overrides the course's exam
export const examCfg = () => Object.assign({ n: EXAM_N, min: EXAM_MIN, penalty: null, desc: '' }, C && C.exam, curPart() && curPart().exam);
// Readiness of the part, weighted by how often each type came up; and the type to train next
// Open-book exam (C.exam.book): the cheat sheet opens while practising and in the mock exam, as the real sheet would
export const openBook = () => !!(C.exam && C.exam.book);
/* ---------- HOME (of a course) ---------- */
// Each part has its own test date (settings.partDates[partId]); 'Tudo' and courses without parts use settings.testDate.
export const testDate = () => { const p = curPart(); return p ? ((S.settings.partDates || {})[p.id] || '') : S.settings.testDate; };
export function setTestDate(v) { const p = curPart(); if (p) { S.settings.partDates = Object.assign({}, S.settings.partDates, { [p.id]: v }); } else S.settings.testDate = v; }
export function daysLeft() { const t = testDate(); if (!t) return null; const d = new Date(t + 'T09:00:00'); const n = Math.ceil((d - new Date()) / 864e5); return isNaN(n) ? null : n; }
export const bdAll = () => (C && C.builds) || [];
