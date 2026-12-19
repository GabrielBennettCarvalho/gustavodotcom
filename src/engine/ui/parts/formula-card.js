import { go, view } from '../../app/navigation.js';
import { C } from '../../app/store.js';
import { esc, md } from '../kit/text.js';

let fxBtn = null;   // the formula whose card is open
export function fxClose() { const c = document.getElementById('fxcard'); if (c) c.remove(); if (fxBtn) fxBtn.setAttribute('aria-expanded', 'false'); fxBtn = null; }
/* ---------- FORMULAS: every formula of the course with what each symbol means ---------- */
export const fxLegend = F => `<dl class="fx-legend">${(F.legend || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${md(v)}</dd>`).join('')}</dl>`;
// The card beside a formula: to the right of the content when there is room, under the formula otherwise, and as a
// sheet at the bottom of a phone screen.
function fxOpen(b) {
  const gl = b.dataset.gl, id = b.dataset.fx, F = gl ? (C && C.glossary && C.glossary[gl] !== undefined ? { name: gl } : null) : C && C.formulas && C.formulas[id]; if (!F) return;
  if (fxBtn === b) { fxClose(); return; }
  fxClose(); fxBtn = b; b.setAttribute('aria-expanded', 'true');
  const c = document.createElement('div'); c.id = 'fxcard'; c.className = 'fx-card'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', F.name);
  const head = `<div class="row"><span class="eyebrow">${esc(F.name)}</span><span class="spacer"></span><button type="button" class="btn ghost small" data-fxx aria-label="Fechar">✕</button></div>`;
  c.innerHTML = gl ? `${head}<p style="margin-top:6px">${md(C.glossary[gl], true)}</p>`
    : `${head}
    <p class="fx-f">${esc(F.f)}</p>${fxLegend(F)}${F.note ? `<p class="muted fx-note">${md(F.note)}</p>` : ''}${view.name !== 'formulas' ? `<button type="button" class="btn ghost small" data-fxall="${esc(id)}">Ver no formulário</button>` : ''}`;
  document.body.appendChild(c); fxPlace(); c.querySelector('[data-fxx]').focus({ preventScroll: true });
}
function fxPlace() {
  const c = document.getElementById('fxcard'); if (!c || !fxBtn) return; if (!fxBtn.isConnected) { fxClose(); return; }
  if (innerWidth < 700) { c.classList.add('sheet'); c.style.left = c.style.top = c.style.width = ''; return; }
  c.classList.remove('sheet');
  const r = fxBtn.getBoundingClientRect(), col = (fxBtn.closest('.f-main, .sheet-item, .page') || fxBtn).getBoundingClientRect(), room = innerWidth - col.right - 28;
  c.style.width = room >= 260 ? Math.min(340, room) + 'px' : '';   // beside the content when 260 px or more are free
  const w = c.offsetWidth, h = c.offsetHeight;
  let left, top;
  if (room >= 260) { left = col.right + 16; top = Math.min(Math.max(8, r.top - 10), innerHeight - h - 8); }
  else { left = Math.min(Math.max(8, r.left), innerWidth - w - 8); top = r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - h - 6) : r.bottom + 6; }
  c.style.left = left + 'px'; c.style.top = top + 'px';
}
// capture phase: a tap on a formula must not also count as a tap on what holds it
document.addEventListener('click', ev => {
  const t = ev.target, b = t.closest && t.closest('.fx');
  if (b) { ev.preventDefault(); ev.stopPropagation(); fxOpen(b); return; }
  const c = document.getElementById('fxcard'); if (!c) return;
  const all = t.closest && t.closest('[data-fxall]');
  if (all) { ev.stopPropagation(); const id = all.dataset.fxall; fxClose(); go('formulas'); const e = document.getElementById('fx-' + id); if (e) { e.scrollIntoView({ block: 'center' }); e.classList.add('flash'); } return; }
  const x = t.closest && t.closest('[data-fxx]');
  if (x || !c.contains(t)) { const back = fxBtn; fxClose(); if (x && back) back.focus(); }
}, true);
window.addEventListener('scroll', fxPlace, { passive: true });
 window.addEventListener('resize', fxPlace);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && fxBtn) { const b = fxBtn; fxClose(); b.focus(); } });
