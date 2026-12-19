import { pastGroups, skillOf } from '../../app/catalog.js';
import { start } from '../../app/session.js';
import { peek } from '../../app/stats.js';
import { SKBYID, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { line, share } from '../kit/line.js';
import { list, page } from '../kit/page.js';
import { esc } from '../kit/text.js';

export function Past() {
  const L = pastGroups().map(g => { const ok = g.qs.filter(q => peek(q.id).c > 0).length, ts = [...new Set(g.qs.map(q => (SKBYID[skillOf(q)] || q).t))];
    return `<li><button type="button" class="row-btn" data-act="pastx" data-k="${esc(g.key)}"><span class="row-main"><span class="row-t">${esc(g.key)}</span><span class="row-s">${ts.map(t => esc(TOPICS[t].short)).join(', ')}</span></span><span class="course-p">${line(share(ok, g.qs.length))}<span class="row-s">${ok} de ${g.qs.length} certas</span></span></button></li>`; });
  return page('Exames anteriores', list(L), { back: ['Exame', 'tab', { k: 'exam' }], lead: 'Adaptados a escolha múltipla. Os problemas grandes vêm por passos.', cls: 'mid' });
}
on({ pastx: d => start('past', { key: d.k }) });
