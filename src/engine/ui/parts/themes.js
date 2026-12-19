import { TH_SHOW, themeDone, themeHalf, themeName, themeSkill } from '../../app/exams.js';
import { themeStart } from '../../app/session.js';
import { on } from '../kit/actions.js';
import { btn } from '../kit/page.js';
import { esc, fxify } from '../kit/text.js';

// Themes missed in mock exams, as rows. all: what examThemes() or openThemes() gives. quiet: the screen already has its main button
export function themeRows(all, quiet) {
  const done = x => themeDone(x.key, x.d), L = [...all.filter(x => !done(x)), ...all.filter(done)], first = L.find(x => !done(x));
  const one = x => { const s = themeSkill(x.key), half = themeHalf(x.key, x.d);
    return `<li class="item"><div class="item-main"><span class="row-t">${esc(themeName(x.key))}</span><span class="row-s">${done(x) ? 'Revisto' : `Falhaste ${x.miss} de ${x.n}${half ? ', faltam as contas' : ''}`}</span>${s && s.sheet ? `<details class="fold"><summary>Resumo</summary><div class="lesson">${fxify(s.sheet)}</div></details>` : ''}</div>
      ${btn(done(x) ? 'Repetir' : 'Rever tema', 'themeGo', { k: x.key, d: x.d }, x === first && !quiet ? 'primary' : '')}</li>`; };
  return `<ul class="rows">${L.slice(0, TH_SHOW).map(one).join('')}</ul>${L.length > TH_SHOW ? `<details class="fold"><summary>Mais ${L.length - TH_SHOW}</summary><ul class="rows">${L.slice(TH_SHOW).map(one).join('')}</ul></details>` : ''}`;
}
on({ themeGo: d => themeStart(d.k, +d.d) });
