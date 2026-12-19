import { go, renderView, view } from '../../app/navigation.js';
import { opById, opDone, opDue, opKeep, opList, opRec, opSave, opStart } from '../../app/open.js';
import { LBYID, SKBYID, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { btn, focus, list, page, row } from '../kit/page.js';
import { esc, md, renderD } from '../kit/text.js';
import { calcTool } from '../parts/calculator.js';
import { theory } from '../parts/question.js';

const opTbl = t => t ? `<div class="tbl-wrap"><table><thead><tr>${t.h.map((x, i) => `<th${i ? ' class="num"' : ''}>${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map((x, i) => `<td${i ? ' class="num"' : ''}>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
const dec = n => String(n).replace('.', ',');
export function OpenList() {
  const L = opList(), next = L.find(o => opDue(o));
  return page('Perguntas abertas', list(L.map(o => { const r = opRec(o), done = opDone(o);
    return row({ act: 'openQ', data: { k: o.id }, mark: done ? 'ready' : o === next ? 'now' : r && r.d ? 'training' : 'todo', title: esc(o.title), sub: [esc(TOPICS[o.t].short), o.src && esc(o.src), o.calc ? 'com contas' : o.paper ? 'com desenho' : ''].filter(Boolean).join(', '), end: r && r.d ? `${r.ok} de ${r.of} pontos` : '' }); })),
    { back: ['Exame', 'tab', { k: 'exam' }], lead: 'Respondes por escrito e corriges com a resolução.', cls: 'mid' });
}
export function OpenScreen() {
  const o = opById(view.id), s = SKBYID[o.skill], r = opRec(o), done = !!view.shown, ticks = view.tick || [], save_ = n => `Guardar ${n} de ${o.rub.length} pontos`;
  const rubric = `<fieldset class="rubric"><legend>O que tinha a tua resposta?</legend>${o.rub.map((x, i) => `<label class="check"><input type="checkbox" data-open-tick="${i}" ${ticks.includes(i) ? 'checked' : ''}> <span>${md(x)}</span></label>`).join('')}</fieldset>`;
  return focus({ out: 'openBack', count: `${dec(o.pts)} ${o.pts === 1 ? 'valor' : 'valores'}`, tools: calcTool(),
    main: `${o.src ? `<p class="about">${esc(o.src)}</p>` : ''}<h1 class="q">${md(o.q)}</h1>${opTbl(o.tbl)}${o.d ? `<div class="diagram">${renderD(o.d)}</div>` : ''}
      <label class="note"><b>A tua resposta</b><textarea id="openTxt" rows="7" placeholder="Aqui ou no papel" ${done ? 'readonly' : ''}>${esc((r && r.txt) || '')}</textarea></label>
      ${done ? `<section class="feedback"><h2>Resolução</h2><div>${md(o.m)}</div>${o.dm ? `<div class="diagram">${renderD(o.dm)}</div>` : ''}${rubric}${s ? (s.les || []).map(l => theory(LBYID[l])).join('') : ''}</section>` : ''}`,
    foot: done ? btn(save_(ticks.length), 'openSave', {}, 'primary big', 'id="openSaveBtn"') : btn('Ver a resolução', 'openShow', {}, 'primary big') });
}
// what is written is kept, so leaving loses nothing
function opKeepTxt() {
  const el = document.getElementById('openTxt'), o = opById(view.id); if (!el || !o || view.shown) return;
  opKeep(o, el.value);
}
on({ openQ: d => opStart(d.k), openShow() { opKeepTxt(); view.shown = true; renderView(); }, openSave: () => opSave(), openBack: () => go(view.planKey ? 'home' : 'opens') });
document.addEventListener('input', ev => { if (ev.target.id === 'openTxt') opKeepTxt(); });
// ticking a point changes only the count on the button, so the screen never jumps
document.addEventListener('change', ev => { const i = ev.target.dataset && ev.target.dataset.openTick; if (i === undefined || view.name !== 'open') return;
  const t = new Set(view.tick || []); ev.target.checked ? t.add(+i) : t.delete(+i); view.tick = [...t];
  const b = document.getElementById('openSaveBtn'), o = opById(view.id); if (b && o) b.textContent = `Guardar ${t.size} de ${o.rub.length} pontos`; });
