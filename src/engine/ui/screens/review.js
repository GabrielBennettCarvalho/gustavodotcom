import { TRAIN_CLEAR } from '../../domain/constants.js';
import { examReviewPool, reviewPool, skippedPool } from '../../app/catalog.js';
import { EX_OK, examCount, examDate, examPartName, openThemes, themeName, themeOf } from '../../app/exams.js';
import { go } from '../../app/navigation.js';
import { start } from '../../app/session.js';
import { BYID, S } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { btn, list, plural, row, section } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { themeRows } from '../parts/themes.js';

/* Revisão: the mistakes waiting, by theme; the themes missed in mock exams; the exams done; the notes. */
const mistakes = () => [...new Set([...reviewPool(), ...examReviewPool()])];
export const marks20 = g => g.toFixed(1).replace('.', ',');
export function Review() {
  const tr = reviewPool().length, ex = examReviewPool().length, sk = skippedPool().length, TH = openThemes(), E = [...(S.exams || [])].reverse(), all = mistakes(), notes = Object.keys(S.notes).filter(k => S.notes[k] && BYID[k]).length;
  const by = new Map(); all.forEach(q => { const k = themeOf(q); by.set(k, (by.get(k) || 0) + 1); });
  const rows = [...by].sort((a, b) => b[1] - a[1]).map(([k, n]) => row({ act: 'reviewTheme', data: { k }, title: esc(themeName(k)), end: plural(n, 'erro', 'erros') }));
  if (sk) rows.push(row({ act: 'startReview', data: { k: 'skipped' }, title: 'Perguntas saltadas', end: String(sk) }));
  const exams = E.map(x => row({ act: 'examOpen', data: { d: x.d }, title: `${marks20(x.g)} valores`, sub: `${examDate(x.d)}${examPartName(x) ? `, ${esc(examPartName(x))}` : ''}`, end: `${examCount(x, EX_OK)} de ${x.n} certas` }));
  return `<main class="page"><section class="hero"><h1>${all.length ? `${plural(all.length, 'erro', 'erros')} por rever` : 'Nada por rever'}</h1>${all.length ? `<p class="lead">Saem quando os acertares ${TRAIN_CLEAR} vezes seguidas.</p>
      <div class="do">${btn('Rever', 'startReview', { k: tr ? 'review' : 'reviewExam' }, 'primary big')}${tr && ex ? btn(`Só os do exame simulado (${ex})`, 'startReview', { k: 'reviewExam' }, 'text') : ''}</div>` : ''}</section>
    ${TH.length ? section('Temas que falhaste no exame simulado', themeRows(TH, all.length > 0)) : ''}
    <div class="cols even">${rows.length ? `<div class="col">${section('Por tema', list(rows))}</div>` : ''}<div class="col">${section(exams.length ? 'Exames simulados' : 'Notas', list([...exams, row({ act: 'view', data: { v: 'notes' }, title: 'As minhas notas', end: String(notes) })]))}</div></div></main>`;
}
on({
  startReview: d => start(d.k), examOpen: d => go('examreview', { d: +d.d }),
  reviewTheme(d) { const L = mistakes().filter(q => themeOf(q) === d.k); start('retry', { ids: L.map(q => q.id), title: themeName(d.k), examGrading: L.every(q => !reviewPool().includes(q)) }); },
});
