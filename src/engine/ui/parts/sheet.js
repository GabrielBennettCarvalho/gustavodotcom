import { shortPast } from '../../domain/questions.js';
import { partSkills, skillOf } from '../../app/catalog.js';
import { renderView } from '../../app/navigation.js';
import { sheetMine } from '../../app/readiness.js';
import { openBook } from '../../app/scope.js';
import { BANK, S, SKBYID, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { btn, iconBtn, toolBtn } from '../kit/page.js';
import { esc, fxify, noteMd } from '../kit/text.js';

const sheetNotes = s => BANK.filter(q => skillOf(q) === s.id && S.notes[q.id]).map(q => `<li>${noteMd(S.notes[q.id])}</li>`).join('');
const sheetEntry = s => { const n = sheetNotes(s); return `<div class="lesson">${s.sheet ? fxify(s.sheet) : '<p class="muted">Sem resumo.</p>'}</div>${n ? `<ul class="sheet-notes">${n}</ul>` : ''}`; };
// Every type's entry, by topic. tools: the buttons and the exams of the Cábula screen
export function sheetItems(sk, tools) {
  return Object.entries(TOPICS).map(([t, T]) => { const of = sk.filter(s => s.t === t); if (!of.length) return '';
    return `<h2 class="sheet-topic">${esc(T.label)}</h2>${of.map(s => { const mine = sheetMine(s);
      return `<div class="sheet-item"><div class="sheet-h"><b>${esc(s.label)}</b>${tools ? `<span class="no-print seen-list">${(s.seen || []).map(k => `<span class="seen" title="${esc(k)}">${esc(shortPast(k))}</span>`).join('')}</span>${btn(mine ? 'Tirar' : 'Pôr na cábula', 'pin', { k: s.id, v: mine ? 0 : 1 }, 'text no-print')}` : ''}</div>${sheetEntry(s)}</div>`; }).join('')}`; }).join('');
}
/* The cheat sheet while solving, in open-book courses only. Opening it never counts as a hint, as in the exam, and it stays
   open from one question to the next. sid: the type being practised, or null in the mock exam (the student's whole sheet). */
let sheetOpen = false;
on({ cab() { sheetOpen = !sheetOpen; renderView(); } });
const canPeek = sid => openBook() && (sid === null || !!(SKBYID[sid] && SKBYID[sid].sheet));
export const sheetTool = sid => canPeek(sid) ? toolBtn('Cábula', 'cab', {}, sheetOpen) : '';
export function sheetPanel(sid) {
  if (!sheetOpen || !canPeek(sid)) return '';
  const mine = sid === null ? partSkills().filter(sheetMine) : [];
  return `<div class="panel-h"><h2>${sid === null && !mine.length ? 'Cábula, todos os tipos' : 'A tua cábula'}</h2>${iconBtn('close', 'Fechar a cábula', 'cab')}</div>
    ${sid === null ? sheetItems(mine.length ? mine : partSkills(), false) : `<b>${esc(SKBYID[sid].label)}</b>${sheetEntry(SKBYID[sid])}`}`;
}
