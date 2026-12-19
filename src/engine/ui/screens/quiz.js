import { fmt } from '../../domain/dates.js';
import { skillOf } from '../../app/catalog.js';
import { go } from '../../app/navigation.js';
import { examCfg, openBook } from '../../app/scope.js';
import { choose, curItem, dropSession, finish, grade, isMulti, next, qCount, qIndex, ses, skip } from '../../app/session.js';
import { BYID, C, LBYID, S, save, SKBYID } from '../../app/store.js';
import { on, onKey } from '../kit/actions.js';
import { glyph } from '../kit/icons.js';
import { btn, focus } from '../kit/page.js';
import { esc, md } from '../kit/text.js';
import { calcTool } from '../parts/calculator.js';
import { labPracticeBtn, labQPad, labQPadRestore } from '../parts/labs.js';
import { media, theory } from '../parts/question.js';
import { sheetPanel, sheetTool } from '../parts/sheet.js';

/* ---------- the clock of the mock exam ---------- */
let tick = null;
const timeLeft = () => Math.max(0, ses.timeLimit - Math.floor((Date.now() - ses.startedAt) / 1000));
function startTimer() { if (tick) return; tick = setInterval(() => { if (!ses || ses.ended || !ses.timeLimit) { clearInterval(tick); tick = null; return; }
  const el = document.getElementById('timer'), left = timeLeft(); if (el) { el.textContent = fmt(left); el.classList.toggle('hot', left <= 120); } if (left <= 0) finish(); }, 250); }
export function afterQuizRender() { if (ses && ses.timeLimit) startTimer(); labQPadRestore(); const n = document.getElementById('nextBtn'); if (n) n.focus({ preventScroll: true }); }

/* ---------- a question ---------- */
const KINDS = { method: 'Que método?', check: 'Verificação' };
// what is worth knowing about this question before answering; most have nothing to say
const about = (q, it, exam) => [it.recall && 'Dos cartões anteriores', exam && ses.items.indexOf(it) < (examCfg().heavy || 0) && 'Vale o dobro', KINDS[q.kind], !exam && q.step && `Passo ${q.step.replace('/', ' de ')}`, !exam && it.rev && 'Já falhaste esta'].filter(Boolean).join(', ');
const progress = (it, exam) => ses.items.filter(x => x.kind === 'q').map(x => { const r = ses.results.find(y => y.item === x); return { s: r ? r.skipped ? 'skip' : exam || r.ok ? 'ready' : 'bad' : x === it ? 'now' : 'todo' }; });
function options(q, it, multi, show) {
  const right = [].concat(q.a);
  return `<div class="opts" role="group" aria-label="Opções">${it.order.map((oi, pos) => { const mine = ses.picked.has(oi), ok = right.includes(oi), cls = show ? ok ? 'right' : mine ? 'wrong' : 'off' : mine ? 'sel' : '';
    const mark = show && ok ? glyph('check') : show && mine ? glyph('close') : multi ? (mine ? glyph('check') : '') : pos + 1;
    return `<button type="button" class="opt ${cls}${multi ? ' multi' : ''}" data-act="opt" data-oi="${oi}" ${multi ? `aria-pressed="${mine}"` : ''} ${ses.answered ? 'disabled' : ''}><span class="k">${mark}</span><span class="txt">${md(q.o[oi], true)}</span>${show && multi && ok && !mine ? '<span class="tag">Faltou esta</span>' : ''}</button>`; }).join('')}</div>`;
}
function verdict(q, ok) {
  if (ok) return 'Certo'; const right = [].concat(q.a); if (right.length < 2) return 'Ainda não';
  const miss = right.filter(i => !ses.picked.has(i)).length, extra = [...ses.picked].filter(i => !right.includes(i)).length;
  return `Ainda não: ${[miss && (miss === 1 ? 'faltou uma' : `faltaram ${miss}`), extra && (extra === 1 ? 'uma a mais' : `${extra} a mais`)].filter(Boolean).join(', ')}`;
}
// After answering. Wrong: why, the theory open and a place to note what was missing. Right: the explanation, the rest folded.
function Feedback(q, it) {
  const r = ses.results.find(x => x.item === it), ok = !!(r && r.ok), sk = SKBYID[skillOf(q)], toSheet = openBook() && sk, right = [].concat(q.a);
  const why = [...ses.picked].filter(oi => !right.includes(oi) && q.w && q.w[oi]).map(oi => `<p><b>Porque não “${md(q.o[oi])}”:</b> ${md(q.w[oi])}</p>`).join('');
  const lab = `${q.anim ? `<button type="button" class="btn" data-gl="anim" data-id="${esc(q.id)}">Ver a resolução animada</button>` : ''}${labPracticeBtn(q.les)}`;
  const note = `<textarea id="note-${esc(q.id)}" data-note="${esc(q.id)}" rows="2">${esc(S.notes[q.id] || '')}</textarea>`, id = `note-${esc(q.id)}`;
  return `<section class="feedback ${ok ? 'ok' : 'ko'}" aria-live="polite"><h2>${verdict(q, ok)}${C.verdict ? ` <small>${esc(ok ? C.verdict.ok : C.verdict.ko)}</small>` : ''}</h2>
    ${why}<p>${md(q.e)}</p>${lab ? `<div class="do">${lab}</div>` : ''}${theory(LBYID[q.les], q.card, !ok)}
    ${ok && !S.notes[q.id] ? `<details class="fold"><summary>Escrever uma nota</summary>${note}</details>` : `<label class="note"><b>${toSheet ? 'Para a tua cábula: o que te faltou?' : 'Nota'}</b>${note}</label>`}
    ${q.src ? `<p class="src">${esc(q.src)}</p>` : ''}</section>`;
}
function foot(q, exam, multi) {
  const last = ses.i >= ses.items.length - 1, keys = t => `<span class="keys">${t}</span>`, off = ses.picked.size ? '' : 'disabled';
  if (ses.answered) return `${btn(last ? 'Ver resultado' : 'Seguinte', 'next', {}, 'primary big', 'id="nextBtn"')}${keys('ou Enter')}<span class="spacer"></span>${last ? '' : btn('Terminar', 'quit', {}, 'text')}`;
  if (exam) return `${btn(last ? 'Entregar' : 'Seguinte', 'confirm', {}, 'primary big', off)}${btn('Em branco', 'skip', {}, 'text')}<span class="spacer"></span>${last ? '' : btn('Entregar', 'finish', {}, 'text')}`;
  return `${multi ? btn('Confirmar', 'confirm', {}, 'primary big', off) : ''}${btn('Saltar', 'skip', {}, 'text')}${keys(multi ? `1 a ${q.o.length} marca, Enter confirma` : `1 a ${q.o.length} responde, S salta`)}`;
}
export function Quiz() {
  const it = curItem(), q = BYID[it.id], exam = ses.mode === 'exam', multi = isMulti(q), show = ses.answered && !exam, sid = exam ? null : ses.mode === 'learn' ? undefined : skillOf(q), m = media(q), meta = about(q, it, exam);
  const side = m && !exam, text = `${meta ? `<p class="about">${meta}</p>` : ''}<h1 class="q">${md(q.q)}</h1>${multi ? '<p class="muted">Seleciona todas as corretas</p>' : ''}${q.ctx ? theory(LBYID[q.ctx], 0, false, 'O caso') : ''}`;
  const rest = `${options(q, it, multi, show)}${show ? Feedback(q, it) : ''}`, pad = q.lab && !exam ? labQPad(q) : '';
  return focus({ items: progress(it, exam), count: `${qIndex()} de ${qCount()}`, cls: side ? 'two' : '',
    tools: `${exam ? `<span class="timer${timeLeft() <= 120 ? ' hot' : ''}" id="timer" role="timer">${fmt(timeLeft())}</span>` : ''}${sid === undefined ? '' : sheetTool(sid)}${calcTool()}`,
    main: side ? `<div class="q-media">${m}${pad}</div><div class="q-side">${text}${rest}</div>` : `${text}${m}${pad}${rest}`, foot: foot(q, exam, multi), panel: sid === undefined ? '' : sheetPanel(sid) });
}
on({
  opt: d => choose(+d.oi), confirm() { if (ses && ses.picked.size) grade(); }, next: () => next(), skip: () => skip(), finish: () => finish(),
  quit() { if (ses && ses.results.length) finish(); else { dropSession(); S.sesCur = null; save(); go('home'); } },
});
onKey('quiz', ev => {
  if (!ses) return; const it = curItem(), k = ev.key;
  if (/^[1-6]$/.test(k) && !ses.answered) { const oi = it.order[+k - 1]; if (oi !== undefined) { ev.preventDefault(); choose(oi); } }
  else if (/^s$/i.test(k) && !ses.answered && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); skip(); }
  else if (k === 'Enter') { ev.preventDefault(); if (ses.answered) next(); else if ((ses.mode === 'exam' || isMulti(BYID[it.id])) && ses.picked.size) grade(); }
});
