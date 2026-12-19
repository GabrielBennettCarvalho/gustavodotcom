import { go, renderView, view } from '../../app/navigation.js';
import { BYID } from '../../app/store.js';
import { page } from '../kit/page.js';
import { esc, md } from '../kit/text.js';
import { courseLabs, glabProblem, labLink, labQPadOpen } from '../parts/labs.js';
import { GPLAYER } from '../parts/player.js';

/* ---------- the lab screen (view 'glab') ---------- */
let glabCtl = null;
export function GraphLab() {
  const lab = courseLabs().find(l => l.id === view.lab); if (!lab) return page('Laboratório não encontrado', '');
  if (!view.kind && !view.ex) view.kind = lab.kinds[0].id;
  if (!view.seed) view.seed = GRAPH.newSeed();
  view.opt = view.opt || {};
  const kind = lab.kinds.find(k => k.id === view.kind);
  const opts = (view.ex ? ((lab.examples || []).find(e => e.id === view.ex) || {}).opts : kind && kind.opts) || [];
  const P = glabProblem(lab, view);
  const chip = (a, k, label, on_, title = '') => `<button type="button" class="chip" data-gl="${a}" data-k="${esc(k)}" aria-pressed="${on_}" title="${esc(title)}">${esc(label)}</button>`;
  return page(esc(lab.title), `<div class="stack"><div class="chips" role="group" aria-label="Tipo de problema">${lab.kinds.map(k => chip('kind', k.id, k.label, !view.ex && view.kind === k.id)).join('')}</div>
      ${(lab.examples || []).length ? `<details class="fold" ${view.ex ? 'open' : ''}><summary>Exemplos das aulas e dos exames</summary><div class="chips">${lab.examples.map(x => chip('ex', x.id, x.label, view.ex === x.id)).join('')}</div></details>` : ''}</div>
    <section class="sec"><div class="sec-h"><h2>${esc(P.title)}</h2><div class="do">${opts.map(o => chip('opt', o.id, o.label, !!view.opt[o.id], o.title)).join('')}${view.ex ? '' : '<button type="button" class="btn" data-gl="new">Novo problema</button>'}</div></div>
      <p class="gp-stmt">${md(P.stmt || '')}</p><div id="glabMount"></div></section>`, { back: ['Matéria', 'tab', { k: 'matter' }], lead: esc(lab.desc || ''), cls: 'lab' });
}
export function afterGraphLabRender() {
  const m = document.getElementById('glabMount'); if (!m) return;
  const lab = courseLabs().find(l => l.id === view.lab), P = glabProblem(lab, view);
  if (glabCtl) glabCtl.destroy();
  glabCtl = (lab.mount || GPLAYER.mount)(m, Object.assign({}, P, { mode: view.mode || 'watch',
    onNew: view.ex ? null : mode => { view.seed = GRAPH.newSeed(); view.mode = mode; renderView(); } }));
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-gl]'); if (!b) return;
  const mode = glabCtl ? glabCtl.mode : view.mode;
  switch (b.dataset.gl) {
    case 'open': go('glab', { lab: b.dataset.k }); break;
    case 'kind': view.kind = b.dataset.k; view.ex = null; view.seed = GRAPH.newSeed(); view.mode = mode; view.opt = {}; renderView(); break;
    case 'ex': view.ex = b.dataset.k; view.mode = mode; view.opt = {}; renderView(); break;
    case 'new': view.seed = GRAPH.newSeed(); view.mode = mode; renderView(); break;
    case 'opt': view.opt = Object.assign({}, view.opt, { [b.dataset.k]: !view.opt[b.dataset.k] }); view.mode = mode; renderView(); break;
    case 'anim': { const q = BYID[b.dataset.id]; if (q && q.anim) GPLAYER.overlay(Object.assign({ title: 'Resolução animada' }, q.anim)); break; }
    case 'lesEx': { const L = labLink(b.dataset.les); if (L) GPLAYER.overlay(Object.assign(glabProblem(L.lab, { ex: L.m.ex }), { mode: 'watch', mount: L.lab.mount })); break; }
    case 'qPad': { const box = b.closest('.q-pad'); if (box) labQPadOpen(box); break; }
    case 'lesGo': { const L = labLink(b.dataset.les); if (!L) break;
      const next = () => glabProblem(L.lab, { kind: L.m.kind, seed: GRAPH.newSeed() });
      GPLAYER.overlay(Object.assign(next(), { mode: 'play', next, mount: L.lab.mount })); break; }
  }
});
