import { partTopics } from '../../app/scope.js';
import { C, TOPICS } from '../../app/store.js';
import { btn, page } from '../kit/page.js';
import { esc, md } from '../kit/text.js';
import { fxLegend } from '../parts/formula-card.js';

export function Formulas() {
  const all = Object.entries(C.formulas || {});
  return page('Formulário', `<div class="no-print do">${btn('Imprimir', 'print')}</div>${partTopics().map(t => { const F = all.filter(([, f]) => f.t === t); return F.length ? `<h2 class="sheet-topic">${esc(TOPICS[t].label)}</h2>${F.map(([id, f]) => `<div class="sheet-item" id="fx-${esc(id)}"><b>${esc(f.name)}</b><p class="fx-f">${esc(f.f)}</p>${fxLegend(f)}${f.note ? `<p class="muted">${md(f.note)}</p>` : ''}</div>`).join('')}` : ''; }).join('')}`, { back: ['Matéria', 'tab', { k: 'matter' }], cls: 'mid sheet' });
}
