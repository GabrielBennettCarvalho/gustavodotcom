import { EX_BLANK, EX_HALF, EX_KO, EX_LATE, EX_OK, examCount, examDate, examRec, examThemes, themeName, themeOf } from '../../app/exams.js';
import { renderView, view } from '../../app/navigation.js';
import { BYID, LBYID } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { glyph } from '../kit/icons.js';
import { line } from '../kit/line.js';
import { page, section, seg } from '../kit/page.js';
import { esc, md } from '../kit/text.js';
import { media, theory } from '../parts/question.js';
import { themeRows } from '../parts/themes.js';
import { marks20 } from './review.js';

// One mock exam, whole: every question as it was asked, the answer given, the right one and why
const EX_TAG = { [EX_HALF]: 'Metade', [EX_KO]: 'Errada', [EX_OK]: 'Certa', [EX_BLANK]: 'Em branco', [EX_LATE]: 'Não chegaste lá' };
function oneQuestion([id, order, picked, s], i) {
  const q = BYID[id], right = [].concat(q.a);
  const opts = order.filter(oi => q.o[oi] !== undefined).map(oi => { const mine = picked.includes(oi), ok = right.includes(oi);
    return `<li class="opt ${ok ? 'right' : mine ? 'wrong' : 'off'}"><span class="k">${ok ? glyph('check') : mine ? glyph('close') : ''}</span><span class="txt">${md(q.o[oi])}</span>${mine ? '<span class="tag">A tua</span>' : ''}</li>`; }).join('');
  const why = picked.filter(oi => !right.includes(oi) && q.w && q.w[oi]).map(oi => `<p><b>Porque não “${md(q.o[oi])}”:</b> ${md(q.w[oi])}</p>`).join('');
  return `<li class="ex-q"><p class="about">${i + 1}. ${esc(themeName(themeOf(q)))}, <b class="${s === EX_OK ? 'good' : s === EX_KO || s === EX_HALF ? 'bad' : ''}">${EX_TAG[s].toLowerCase()}</b></p><p class="q">${md(q.q)}</p>${q.ctx ? theory(LBYID[q.ctx], 0, false, 'O caso') : ''}${media(q)}<ul class="opts">${opts}</ul>${why}<p>${md(q.e)}</p>${theory(LBYID[q.les], q.card, false)}</li>`;
}
export function ExamReview() {
  const rec = examRec(view.d), all = rec.q.map((x, i) => [x, i]).filter(([x]) => BYID[x[0]]), miss = all.filter(([x]) => x[3] !== EX_OK), only = !!view.miss && miss.length > 0, TH = examThemes(rec);
  const pickSeg = miss.length && miss.length < all.length ? seg('Que perguntas mostrar', [['', `Todas (${all.length})`, !only], ['1', `Por acertar (${miss.length})`, only]].map(([k, label, on_]) => ({ act: 'examOnly', data: { k }, label, on: on_ }))) : '';
  return page(`${marks20(rec.g)} valores`, `${line(all.map(([x]) => ({ s: x[3] === EX_OK ? 'ready' : x[3] === EX_KO || x[3] === EX_HALF ? 'bad' : 'skip' })), '', 'thick')}
    ${TH.length ? section('Temas para rever', themeRows(TH)) : ''}${section('Perguntas', `<ol class="ex-list">${(only ? miss : all).map(([x, i]) => oneQuestion(x, i)).join('')}</ol>`, pickSeg)}`,
    { back: ['Revisão', 'tab', { k: 'review' }], lead: `${examDate(rec.d)}. ${examCount(rec, EX_OK)} de ${rec.n} certas${rec.r > rec.g ? `, ${marks20(rec.r)} sem o desconto` : ''}.`, cls: 'mid' });
}
on({ examOnly(d) { view.miss = !!d.k; renderView(); } });
