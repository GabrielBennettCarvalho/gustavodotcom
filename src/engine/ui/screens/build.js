import { BD_PASS, BD_STAGE, bdById, bdPartList, bdStart, bdStatus } from '../../app/builds.js';
import { go, view } from '../../app/navigation.js';
import { S, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { line } from '../kit/line.js';
import { focus, page, section } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { bdWatch, BUILD } from '../parts/builder.js';

/* Oficina de diagramas: the list of exercises and one exercise (the exercise itself is parts/builder.js). */
let bdCtl = null;
const bdBtn = (label, a, b, kind = '', m = '') => `<button type="button" class="btn ${kind}" data-bd="${a}" data-k="${esc(b.id)}" ${m ? `data-m="${m}"` : ''}>${label}</button>`;
export function BuildList() {
  const L = bdPartList();
  const one = b => { const s = bdStatus(b), r = (S.bld || {})[b.id], dots = [0, 1].map(k => ({ s: r && (r.done || (r.stage | 0) > k) ? 'ready' : s.stage === k ? 'now' : 'todo', t: BD_STAGE[k] }));
    return `<li class="item"><div class="item-main"><span class="row-t">${esc(b.title)}</span><span class="row-s">${[esc(s.label), r && r.best ? `melhor ${r.best}%` : '', b.extra ? 'extra' : ''].filter(Boolean).join(', ')}</span>${line(dots, '', 'mini')}</div>
      <div class="item-do">${s.k === 'done' ? bdBtn('Repetir no papel', 'open', b, '', 'paper') : bdBtn(s.stage ? 'No papel' : 'Construir', 'open', b)}${bdBtn('Ver resolvido', 'watch', b, 'text')}</div></li>`; };
  return page('Oficina de diagramas', `${Object.entries(TOPICS).map(([k, T]) => { const of = L.filter(b => b.t === k); return of.length ? section(esc(T.label), `<ul class="rows">${of.map(one).join('')}</ul>`) : ''; }).join('')}`,
    { back: ['Exame', 'tab', { k: 'exam' }], lead: `Constróis com ajuda e, no dia seguinte, desenhas no papel. Passa com ${Math.round(BD_PASS * 100)}%.`, cls: 'mid' });
}
export function BuildScreen() {
  const b = bdById(view.bd);
  return focus({ out: 'bdBack', count: view.mode === 'paper' ? (view.review ? 'Revisão no papel' : 'No papel') : 'Construir', cls: 'wide', main: `<h1 class="lesson-t">${esc(b.title)}</h1><div id="bdRoot"></div>` });
}
function bdClose() { if (bdCtl) { bdCtl.destroy(); bdCtl = null; } }
const bdBack = () => { const k = view.planKey; bdClose(); go(k ? 'home' : 'builds'); };
export function afterBuildRender() {
  const el = document.getElementById('bdRoot'), b = bdById(view.bd); bdClose();
  bdCtl = BUILD.mount(el, b, view.mode, { planKey: view.planKey, review: view.review, onExit: bdBack, onPaper() { const k = view.planKey; bdClose(); go('build', { bd: b.id, mode: 'paper', planKey: k }); } });
}
// leaving the screen any other way keeps the turn where it stopped
export const bdLeave = () => { if (view.name !== 'build') bdClose(); };
on({ bdBack });
document.addEventListener('click', ev => { const b = ev.target.closest('[data-bd]'); if (!b) return; if (b.dataset.bd === 'open') bdStart(b.dataset.k, null, b.dataset.m); else if (b.dataset.bd === 'watch') bdWatch(b.dataset.k); });
