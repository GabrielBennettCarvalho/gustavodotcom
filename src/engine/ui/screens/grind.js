import { gr, GR, GR_ENOUGH, grindCheck, grindDone, grindDrop, grindNew, grindPick, grindStart, grindTree } from '../../app/grind.js';
import { go, view } from '../../app/navigation.js';
import { dropSession } from '../../app/session.js';
import { on } from '../kit/actions.js';
import { coarse } from '../kit/device.js';
import { steps } from '../kit/line.js';
import { focus } from '../kit/page.js';
import { esc, md, renderD } from '../kit/text.js';
import { calcTool } from '../parts/calculator.js';
import { sheetPanel, sheetTool } from '../parts/sheet.js';

/* Grind Mode: endless generated exercises under an exam type (which one comes and how it is checked: app/grind.js). */
const gBtn = (label, a, kind = '', extra = '') => `<button type="button" class="btn ${kind}" data-gr="${a}" ${extra}>${label}</button>`;
// how the app understood the formula, so a missing bracket shows before checking
const grindRead = t => { const T = t.trim() && grindTree(t); return T ? `Lido como ${esc(GR.show(T))}` : '&nbsp;'; };
const KEYS = ['net', '²', 'exp(', 'ln(', 'tanh(', 'σ(', '√(', '(', ')', '/'];
function grindBoxes(x, j) {
  const r = x.r, off = x.ok || gr.done ? 'disabled' : '', cl = i => x.marks ? (x.marks[i] ? 'good' : 'bad') : '', msg = x.msg && !gr.done ? `<p class="pb-msg" role="status">${md(x.msg)}</p>` : '', typing = 'autocomplete="off" autocapitalize="off" spellcheck="false"';
  if (r.ans) return `<div class="pb-res"><div class="pb-answer"><span class="pb-name">${esc(r.name)} =</span><div class="pb-mat v"><div class="pb-gr">${r.ans.map((_, i) => `<input class="pb-cell ${cl(i)}" data-gv="${j},${i}" inputmode="decimal" ${typing} enterkeyhint="next" value="${esc(x.vals[i])}" aria-label="${esc(r.name)}${r.ans.length > 1 ? `, componente ${i + 1}` : ''}" ${off}>`).join('')}</div></div></div>${msg}</div>`;
  return `<div class="pb-res"><div class="pb-answer gr-f"><span class="pb-name">${esc(r.name)} =</span><input class="pb-cell gr-expr ${cl(0)}" data-gv="${j},0" ${typing} autocorrect="off" enterkeyhint="go" placeholder="5net + 1" value="${esc(x.vals[0])}" aria-label="${esc(r.name)}, fórmula" ${off}></div>
    ${off ? '' : `<div class="gr-keys" aria-label="Símbolos">${KEYS.map(k => gBtn(k, 'key', 'small', `data-k="${k}"`)).join('')}</div>`}<p class="muted" id="grRead${j}">${grindRead(x.vals[0])}</p>${msg}</div>`;
}
function grindEnd(pick) {
  const ok = gr.done === 'ok', x = gr.ex, tip = gr.want && gr.n === gr.want ? `${gr.want} feitos, ${gr.ok} à primeira.` : ok && gr.run === GR_ENOUGH ? `${GR_ENOUGH} seguidos. Este já está.` : '';
  const title = ok ? 'Certo' : gr.done === 'fixed' ? 'Corrigido' : pick ? esc(gr.res[0].r.say || `O erro está na linha ${gr.res[0].r.a + 1}`) : 'Resolução';
  return `<section class="feedback ${ok ? 'ok' : 'ko'}" aria-live="polite"><h2>${title}</h2>${ok ? `<details class="fold"><summary>Ver a resolução</summary><p>${md(x.e)}</p></details>` : `<p>${md(x.e)}</p>`}${tip ? `<p><b>${tip}</b></p>` : ''}</section>`;
}
function grindFoot(pick) {
  const ok = gr.done === 'ok', big = 'primary big', id = 'id="grNext"';
  if (gr.done) return gr.want && gr.n === gr.want ? `${gBtn('Acabar', 'quit', big, id)}${gBtn('Continuar', 'next', 'text')}` : `${gBtn(ok ? 'Outro' : 'Outro parecido', ok ? 'next' : 'again', big, id)}${ok || gr.only ? '' : gBtn('Outra variante', 'next', 'text')}`;
  if (pick) return `<span class="muted">${gr.res[0].r.say ? 'Escolhe uma' : 'Toca na linha com o erro'}</span>`;
  return `${gBtn('Verificar', 'check', big)}${gr.res.some(y => y.r.ans) ? gBtn('±', 'sign', 'pb-sign', 'aria-label="Trocar o sinal"') : ''}${gBtn('Não sei', 'show', 'text')}`;
}
export function Grind() {
  const g = gr.g, x = gr.ex, pick = gr.res[0].r.pick, inRound = gr.want && (gr.n < gr.want || (gr.n === gr.want && gr.done));
  const count = inRound ? `${Math.min(gr.n + (gr.done ? 0 : 1), gr.want)} de ${gr.want}` : gr.n ? `${gr.ok} de ${gr.n} certos` : '';
  const sel = `<select data-gr-var aria-label="Variante">${[['', 'Misturadas'], ...g.vars.map(y => [y.id, y.label])].map(([k, l]) => `<option value="${esc(k)}" ${gr.only === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const body = pick ? `<div class="opts" role="group" aria-label="Opções">${pick.map((l, i) => { const c = !gr.done ? '' : i === gr.res[0].r.a ? 'right' : i === gr.picked ? 'wrong' : 'off'; return `<button type="button" class="opt ${c}" data-gr="pick" data-i="${i}" ${gr.done ? 'disabled' : ''}><span class="k">${i + 1}</span><span class="txt">${md(l)}</span></button>`; }).join('')}</div>` : gr.res.map(grindBoxes).join('');
  return focus({ out: 'grindQuit', items: inRound ? steps(gr.want, gr.n - (gr.done ? 1 : 0), true) : undefined, count, tools: sheetTool(g.skill) + calcTool(), panel: sheetPanel(g.skill), foot: grindFoot(pick),
    main: `<div id="grCard"><div class="gr-top"><span class="about">${esc(g.vars.find(y => y.id === gr.v).label)}</span>${sel}</div><h1 class="q">${md(x.q)}</h1>${x.d ? `<div class="diagram">${[].concat(x.d).map(renderD).join('')}</div>` : ''}${body}${gr.msg ? `<p class="pb-msg" role="status">${md(gr.msg)}</p>` : ''}${gr.done ? grindEnd(pick) : ''}</div>` });
}
export function afterGrindRender() {
  if (!gr) return; const f = gr.focus; gr.focus = null; if (!f) return;
  const cells = [...document.querySelectorAll('#grCard input[data-gv]')].filter(c => !c.disabled);
  if (f === 'next') { const b = document.getElementById('grNext'), v = document.querySelector('#grCard .feedback'); if (b) b.focus({ preventScroll: true }); if (v) v.scrollIntoView({ block: 'nearest' }); return; }
  const t = f === 'bad' ? cells.find(c => c.classList.contains('bad')) : cells.find(c => !c.value) || cells[0];
  // on a phone the keyboard would cover the statement before it was read: the first box is focused only with a mouse
  if (t && (f !== 'first' || !coarse())) { t.focus({ preventScroll: true }); if (f === 'bad') t.select(); }
}
/* ---------- events ---------- */
const grindInput = () => { const a = document.activeElement; return a && a.dataset && a.dataset.gv !== undefined ? a : gr && gr.cell && document.querySelector(`input[data-gv="${gr.cell}"]`); };
function grindType(el, text, pos) { el.value = text; if (pos !== undefined) el.setSelectionRange(pos, pos); el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); }
function grindQuit() { const to = gr && gr.from === 'exam' ? 'exam' : 'home'; grindDrop(); dropSession(); go(to); }
const DO = {
  quit: grindQuit, next() { grindNew(); go('grind'); }, again() { grindNew(gr.v); go('grind'); }, check: () => grindCheck(), show: () => grindDone('shown'), pick: b => grindPick(+b.dataset.i),
  sign() { const el = grindInput(); if (el && !el.classList.contains('gr-expr')) grindType(el, /^[−-]/.test(el.value) ? el.value.slice(1) : '−' + el.value); },
  key(b) { const el = b.closest('.pb-res').querySelector('input'), k = b.dataset.k, s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? s; grindType(el, el.value.slice(0, s) + k + el.value.slice(e), s + k.length); },
};
on({ grindQuit });
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-gr]'); if (!b) return;
  if (b.dataset.gr === 'go') grindStart(b.dataset.k, view.name, +b.dataset.n || 0); else if (gr && view.name === 'grind') DO[b.dataset.gr](b);
});
document.addEventListener('change', ev => { if (gr && ev.target.matches('[data-gr-var]')) { gr.only = ev.target.value; grindNew(); go('grind'); } });
document.addEventListener('input', ev => { const t = ev.target; if (!gr || !t.dataset || t.dataset.gv === undefined) return;
  const [j, i] = t.dataset.gv.split(',').map(Number), x = gr.res[j]; x.vals[i] = t.value; t.classList.remove('bad');
  if (!x.r.ans) { const p = document.getElementById('grRead' + j); if (p) p.innerHTML = grindRead(t.value); } });
document.addEventListener('focusin', ev => { if (gr && ev.target.dataset && ev.target.dataset.gv !== undefined) gr.cell = ev.target.dataset.gv; });
// the symbol buttons must not take the focus away from the box they write in
document.addEventListener('pointerdown', ev => { if (ev.target.closest && ev.target.closest('[data-gr="key"],[data-gr="sign"]')) ev.preventDefault(); });
document.addEventListener('keydown', ev => {
  const t = ev.target; if (!gr || ev.key !== 'Enter' || !t.dataset || t.dataset.gv === undefined) return; ev.preventDefault();
  const cells = [...document.querySelectorAll('#grCard input[data-gv]')].filter(c => !c.disabled), n = cells.slice(cells.indexOf(t) + 1).find(c => !c.value) || cells.find(c => !c.value);
  if (n) n.focus(); else grindCheck();
});
