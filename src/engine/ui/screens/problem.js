import { PB_KIND, pbCells, pbIsMat, pbNum, pbRows, pbText } from '../../domain/typed.js';
import { go } from '../../app/navigation.js';
import { pb, pbAdvance, pbCheck, pbDrop, pbHint, pbKeep, pbSaved, pbStart, pbStatus, pbTypes } from '../../app/problems.js';
import { LBYID, LES2SK, S } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { narrow } from '../kit/device.js';
import { line } from '../kit/line.js';
import { btn, focus, page, plural, section } from '../kit/page.js';
import { esc, md } from '../kit/text.js';
import { calcTool } from '../parts/calculator.js';
import { planNextBtn } from '../parts/plan-next.js';
import { media, theory } from '../parts/question.js';
import { sheetPanel, sheetTool } from '../parts/sheet.js';

/* Problemas-chave: the typed exam problems (rules in app/problems.js). Statement on one side, the steps on the other. */
export function ProblemPick() {
  const L = pbTypes().map(p => { const st = pbStatus(p), T = S.prob.t[p.id], K = pbSaved(p), half = K && K.si === st.stage;
    const dots = p.stages.map((s, i) => ({ s: T && T.last[s.id] ? 'ready' : i === (T ? T.stage : 0) && !(T && T.done) ? 'now' : 'todo', t: PB_KIND[s.kind] }));
    return `<li class="item"><div class="item-main"><span class="row-t">${esc(p.title)}</span><span class="row-s">${half ? `A meio, passo ${K.i + 1} de ${K.st.length}` : esc(st.label)}</span>${line(dots, '', 'mini')}</div>
      ${btn(half ? 'Continuar' : st.k === 'new' ? 'Começar' : st.k === 'wait' ? 'Fazer já' : st.k === 'done' ? 'Refazer' : 'Continuar', 'pbGo', { k: p.id }, half || st.due ? '' : 'text')}</li>`; });
  return page('Problemas-chave', `<ul class="rows">${L.join('')}</ul>`, { back: ['Exame', 'tab', { k: 'exam' }], lead: 'Escreves só os valores. Fica feito quando resolveres um sozinho.', cls: 'mid' });
}
const statement = St => `<section class="stmt">${St.src || St.pts ? `<p class="about">${[St.src && esc(St.src), St.pts && `${pbNum(St.pts)} valores`].filter(Boolean).join(', ')}</p>` : ''}<p>${md(St.stmt)}</p>${media(St)}</section>`;
export function Problem() {
  if (!pb) return ProblemPick();
  if (pb.result) return pbResults();
  if (pb.focus === 'next' && narrow()) pb.stmtOpen = false;   // on a phone the statement folds, to keep the step in sight
  const typed = pb.steps.filter(y => y.state !== 'given'), x = pb.steps[pb.i], k = typed.indexOf(x) + 1, sk = pb.alone ? pb.p.skill : LES2SK[x.s.les || pb.stage.les] || pb.p.skill;
  const items = typed.map(y => ({ s: { clean: 'ready', helped: 'training', revealed: 'bad' }[y.state] || (y === x && !pb.alone ? 'now' : 'todo') }));
  const left = `<details class="stmt-fold" id="pb-stmt" ${pb.stmtOpen ? 'open' : ''}><summary>Enunciado</summary>${statement(pb.stage)}</details>`;
  const sign = `<button type="button" class="btn pb-sign" data-act="pbSign" aria-label="Trocar o sinal">±</button>`, n = x ? (x.s.hints || []).length : 0;
  const todo = pb.steps.filter(y => y.state === 'todo').length;
  const foot = pb.alone ? `${btn('Verificar', 'pbCheck', {}, 'primary big')}${sign}${btn('Ver a resolução', 'pbHint', {}, 'text')}`
    : pb.showing ? btn('Continuar', 'pbNext', {}, 'primary big', 'id="pbCont"') : `${btn('Verificar', 'pbCheck', {}, 'primary big')}${sign}${btn(x.hints >= n ? 'Ver a resposta' : `Pista (${x.hints + 1} de ${n})`, 'pbHint', {}, 'text')}`;
  return focus({ out: 'pbQuit', items, count: pb.alone ? `Faltam ${todo}` : `Passo ${k} de ${typed.length}`, tools: sheetTool(sk) + calcTool(), cls: 'two', foot, panel: sheetPanel(sk),
    main: `<div class="q-media">${left}</div><div class="q-side">${pb.alone ? pbAnswers() : `${stepsDone(pb.steps.slice(0, pb.i))}${pbStep(x)}`}</div>` });
}
// an alone stage: only the boxes of the results, checked together at the end
const pbAnswers = () => `<div id="pbStep"><h1 class="q">Resolve no papel e escreve os resultados</h1>${pb.steps.map((x, j) => x.state === 'given' ? '' : `<div class="pb-res">${pbGrid(x, j)}${x.msg ? `<p class="pb-msg" role="status">${md(x.msg)}</p>` : ''}</div>`).join('')}${pb.msg ? `<p class="pb-msg" role="status">${md(pb.msg)}</p>` : ''}</div>`;
// only what comes before: a later step that is filled in would give away the answer
const stepsDone = L => L.length ? `<ol class="rows pb-work" aria-label="Passos feitos">${L.map(pbRow).join('')}</ol>` : '';
function pbRow(y) {
  const tag = { clean: 'à primeira', helped: y.hints ? `com ${plural(y.hints, 'pista', 'pistas')}` : 'corrigido', revealed: 'resposta vista', given: y.byQ ? 'já fizeste' : 'já sabes' }[y.state];
  return `<li><details class="pb-row"><summary><span class="pb-name">${esc(y.s.name)}</span><span class="pb-val">${esc(pbText(y.s.ans))}</span><span class="row-s">${tag}</span></summary>${y.s.also ? `<p class="muted">${esc(y.s.also)}</p>` : ''}<p>${md(y.s.e)}</p></details></li>`;
}
function pbGrid(x, si = pb.i) {
  const s = x.s, cells = pbCells(s), rows = pbRows(s.ans), off = pb.showing || (pb.alone && x.state !== 'todo'), mat = pbIsMat(s.ans); let c = 0;
  const html = rows.map((r, ri) => `<div class="pb-gr">${r.map((_, j) => { const i = c++, cl = off ? 'good' : x.marks ? (x.marks[i] ? 'good' : 'bad') : '';
    return cells[i].shown ? `<span class="pb-cell fixed">${pbNum(cells[i].v)}</span>` : `<input class="pb-cell ${cl}" data-act="pval" data-s="${si}" data-c="${i}" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${esc(x.vals[i])}" aria-label="${esc(s.name)}, ${mat ? `linha ${ri + 1}, coluna ${j + 1}` : `componente ${j + 1}`}" ${off ? 'disabled' : ''}>`; }).join('')}</div>`).join('');
  return `<div class="pb-answer"><span class="pb-name">${esc(s.name)} =</span><div class="pb-mat ${mat ? 'm' : 'v'}">${html}</div></div>`;
}
function pbStep(x) {
  const s = x.s, L = LBYID[s.les || pb.stage.les], hints = (s.hints || []).slice(0, x.hints);
  return `<div id="pbStep"><h1 class="q">${md(s.ask)}</h1>${pbGrid(x)}${x.msg ? `<p class="pb-msg" role="status">${md(x.msg)}</p>` : ''}
    ${hints.length && !pb.showing ? `<ol class="hints">${hints.map(h => `<li>${md(h)}</li>`).join('')}</ol>` : ''}
    ${pb.showing ? `<section class="feedback ${x.state === 'revealed' ? 'ko' : 'ok'}" aria-live="polite"><p>${md(s.e)}</p>${s.also ? `<p class="muted">${esc(s.also)}</p>` : ''}</section>` : ''}${theory(L, 0, false)}</div>`;
}
function pbResults() {
  const r = pb.result, St = pb.stage, hard = pb.steps.filter(x => x.state === 'helped' || x.state === 'revealed');
  return `<main class="page narrow"><section class="hero"><h1>${r.marks !== null ? `${pbNum(r.marks)} de ${pbNum(St.pts)} valores` : r.clean ? 'Resolvido à primeira' : 'Resolvido'}</h1><p class="lead">${esc(pb.p.title)}. ${esc(r.next)}</p>
      <div class="do">${pb.planKey ? planNextBtn(true) : btn('Voltar ao início', 'pbDone', {}, 'primary big', 'id="pbEnd"')}${r.more ? btn('Fazer já outro', 'pbGo', { k: pb.p.id }) : ''}</div><p class="muted">+${r.xp} XP</p></section>
    ${St.sol ? section('Resultado', `${St.sol.t ? `<p>${md(St.sol.t)}</p>` : ''}${media(St.sol)}`) : ''}
    ${hard.length ? section('Onde precisaste de ajuda', stepsDone(hard)) : ''}
    ${hard.length < pb.steps.length ? `<details class="fold"><summary>Resolução completa</summary>${stepsDone(pb.steps)}</details>` : ''}</main>`;
}
/* ---------- focus and typing ---------- */
function pbSign() {
  if (!pb) return; const a = document.activeElement, at = a && a.dataset && a.dataset.act === 'pval' ? [+a.dataset.s, +a.dataset.c] : pb.lastCell; if (!at) return;
  const el = document.querySelector(`input.pb-cell[data-s="${at[0]}"][data-c="${at[1]}"]`); if (!el) return;
  el.value = /^[−-]/.test(el.value) ? el.value.slice(1) : '−' + el.value; pb.steps[at[0]].vals[at[1]] = el.value; el.focus();
}
export function afterProblemRender() {
  if (!pb) return; pbKeep(); const f = pb.focus; pb.focus = null;
  if (pb.result) { const e = document.getElementById('pbEnd'); if (e) e.focus({ preventScroll: true }); return; }
  if (!f) return;
  const step = document.getElementById('pbStep'), cont = document.getElementById('pbCont'), cells = [...document.querySelectorAll('input.pb-cell')];
  if (f === 'cont' && cont) cont.focus({ preventScroll: true });
  const t = f === 'bad' ? cells.find(c => c.classList.contains('bad')) : cells.find(c => !c.value);
  if (t && f !== 'cont') { t.focus({ preventScroll: true }); if (f === 'bad') t.select(); }
  if (step) step.scrollIntoView({ block: f === 'next' ? 'start' : 'nearest' });
}
on({
  pbGo: d => pbStart(d.k), pbCheck: () => pbCheck(), pbHint: () => pbHint(), pbSign, pbNext: () => pbAdvance(),
  pbQuit() { const k = pb && pb.planKey; pbDrop(); go(k ? 'home' : 'prob'); }, pbDone() { pbDrop(); go('home'); },
});
let pbKeepT = null;
document.addEventListener('input', ev => { const t = ev.target; if (pb && t.dataset && t.dataset.act === 'pval') { const x = pb.steps[+t.dataset.s]; x.vals[+t.dataset.c] = t.value; t.classList.remove('bad', 'good'); clearTimeout(pbKeepT); pbKeepT = setTimeout(pbKeep, 800); } });
document.addEventListener('focusin', ev => { const t = ev.target; if (pb && t.dataset && t.dataset.act === 'pval') pb.lastCell = [+t.dataset.s, +t.dataset.c]; });
document.addEventListener('toggle', ev => { if (pb && ev.target.id === 'pb-stmt') pb.stmtOpen = ev.target.open; }, true);
// the ± button must not take the focus away from the box it changes
document.addEventListener('pointerdown', ev => { if (ev.target.closest && ev.target.closest('.pb-sign')) ev.preventDefault(); });
// Enter walks through the empty boxes, then checks
document.addEventListener('keydown', ev => {
  const t = ev.target; if (!pb || ev.key !== 'Enter' || !t.dataset || t.dataset.act !== 'pval') return; ev.preventDefault();
  const cells = [...document.querySelectorAll('input.pb-cell')], i = cells.indexOf(t), nx = cells.slice(i + 1).find(c => !c.value) || cells.find(c => !c.value);
  if (nx) nx.focus(); else pbCheck();
});
