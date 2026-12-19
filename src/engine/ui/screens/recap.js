import { rc, rcNext } from '../../app/daily.js';
import { renderView } from '../../app/navigation.js';
import { BYID, LBYID } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { steps } from '../kit/line.js';
import { btn, focus, page } from '../kit/page.js';
import { esc, fxify, md } from '../kit/text.js';
import { media } from '../parts/question.js';

// the warm-up and the review of the day, read instead of done
export function Recap() {
  if (!rc) return page('Nada para rever agora', btn('Voltar ao início', 'home', {}, 'primary big'));
  const n = rc.items.length, frame = (main, foot) => focus({ items: steps(n, rc.i, true), count: `${Math.min(rc.i + 1, n)} de ${n}`, main, foot });
  if (rc.done || rc.i >= n) return page(rc.k === 'warm' ? 'Aquecimento feito' : 'Dia revisto', `<p class="lead">O que não sabias volta amanhã.</p><div class="do">${btn('Voltar ao início', 'home', {}, 'primary big')}</div>`, { cls: 'narrow' });
  const it = rc.items[rc.i];
  if (it.kind === 'les') { const L = LBYID[it.id]; return frame(`<h1 class="lesson-t">${esc(L.title)}</h1><p class="key">${L.trusted ? fxify(L.key) : md(L.key)}</p>`, `${btn('Seguinte', 'rcNext', { k: '' }, 'primary big')}${btn('Abrir a lição', 'read', { id: L.id }, 'text')}`); }
  const q = BYID[it.id], A = [].concat(q.a);
  return frame(`<h1 class="q">${md(q.q)}</h1>${media(q)}<ol class="plain-opts">${q.o.map((o, i) => `<li class="${rc.shown && A.includes(i) ? 'ok' : ''}">${md(o)}</li>`).join('')}</ol>${rc.shown ? `<section class="feedback"><p>${md(q.e)}</p></section>` : ''}`,
    rc.shown ? `${btn('Sabia', 'rcNext', { k: 'yes' }, 'primary big')}${btn('Não sabia', 'rcNext', { k: 'no' }, 'big')}` : `${btn('Ver solução', 'rcShow', {}, 'primary big')}${btn('Passar', 'rcNext', { k: '' }, 'text')}`);
}
on({ rcShow() { if (rc) { rc.shown = true; renderView(); } }, rcNext(d) { if (rc) rcNext(d.k); } });
