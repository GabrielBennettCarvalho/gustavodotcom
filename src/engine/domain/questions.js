import { READY_MIN, READY_PCT } from './constants.js';
import { shuffle } from './random.js';

export const isReserved = q => q.reserved === 'exam';
export const PAST_RE = /^(exame|teste|map|mini|repescagem)/i;
// "Exame 1 2024/25, 6.b" → "Exame 1 2024/25"; "Exame 2020/21, 2.ª época, P3" → "Exame 2020/21, 2.ª época"
export function pastKey(src) {
  if (!src) return null; const seg = String(src).split(', ');
  let k = seg[0].replace(/\s*\(.*\)\s*$/, ''); if (seg[1] && /época|teste/i.test(seg[1])) k += ', ' + seg[1];
  return PAST_RE.test(k) && !/\se\s/.test(k) ? k : null;   // "Exames 2025/26 P4 e 2023/24 P1": in more than one, listed in neither
}
export const isPast = q => !!pastKey(q.src);
export const skillNeed = qs => Math.min(qs.length, Math.max(qs.filter(isPast).length, READY_MIN, Math.ceil(READY_PCT * qs.length)));
export const byLevel = (a, b) => a.l - b.l || String(a.ch || '').localeCompare(String(b.ch || '')) || parseInt(a.step || 0) - parseInt(b.step || 0);
export const shortPast = k => k.replace(/^Exame\s*/i, '').replace(/^(\d)\s+(\d{4}\/\d{2})$/, '$2 E$1');
/* ---------- sessions ---------- */
export function makeItem(q) { const n = q.o.length; const order = q.fixed ? [...Array(n).keys()] : shuffle([...Array(n).keys()]); return { kind: 'q', id: q.id, order }; }
export const viewOf = it => it.kind === 'lesson' ? 'lesson' : it.kind === 'brief' ? 'brief' : 'quiz';
/* Aprender. A lesson whose html has <!--card--> markers is split into cards, one idea each. A question names its card
   with card: n. The flow: card 1, one question on it, card 2, one question on it, …, then two questions on the
   earlier cards ("Revisão rápida"), asked after other cards, which makes the student recall instead of recognise.
   A lesson with no markers stays as before: the whole text, then its two easiest questions. */
const CARD_CUT = /<!--\s*card\s*-->/;
export const lessonCards = L => (L.html || '').split(CARD_CUT);
export const heavy = q => !!(q && (q.calc || q.code || q.ch));
export const nL = n => n === 1 ? '1 lição' : `${n} lições`, nQ = n => n === 1 ? '1 pergunta' : `${n} perguntas`;
