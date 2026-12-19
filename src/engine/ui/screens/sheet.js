import { partSkills, skillOf } from '../../app/catalog.js';
import { renderView, view } from '../../app/navigation.js';
import { sheetMine } from '../../app/readiness.js';
import { openBook } from '../../app/scope.js';
import { BYID, S, save } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { btn, page, seg } from '../kit/page.js';
import { noteMd } from '../kit/text.js';
import { sheetItems } from '../parts/sheet.js';

export function Sheet() {
  const all = !!view.all, sk = partSkills().filter(s => all || sheetMine(s)), loose = Object.keys(S.notes).filter(id => S.notes[id] && BYID[id] && !skillOf(BYID[id]));
  const tabs = seg('Que tipos mostrar', [['mine', 'A minha', !all], ['all', 'Todos os tipos', all]].map(([k, label, on_]) => ({ act: 'sheetAll', data: { k }, label, on: on_ })));
  return page('Cábula', `<div class="no-print do">${tabs}${btn('Imprimir', 'print')}</div>${sheetItems(sk, true) || `<p class="lead">${all ? 'Esta cadeira ainda não tem resumos.' : 'Ainda vazia. Junta os tipos onde falhares; podes pôr outros em “Todos os tipos”.'}</p>`}
    ${loose.length ? `<h2 class="sheet-topic">Outras notas</h2><ul class="sheet-notes">${loose.map(id => `<li>${noteMd(S.notes[id])}</li>`).join('')}</ul>` : ''}`, { back: ['Exame', 'tab', { k: 'exam' }], lead: openBook() ? 'O exame é com consulta.' : '', cls: 'mid sheet' });
}
on({ pin(d) { S.pins[d.k] = +d.v; save(); renderView(); }, sheetAll(d) { view.all = d.k === 'all'; renderView(); }, print: () => window.print() });
