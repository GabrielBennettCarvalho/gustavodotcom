import { unlocked } from '../../app/catalog.js';
import { examRec, examThemes } from '../../app/exams.js';
import { opList } from '../../app/open.js';
import { readiness } from '../../app/readiness.js';
import { examCfg } from '../../app/scope.js';
import { ses, start } from '../../app/session.js';
import { BYID, LEVELS, SKBYID } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { line } from '../kit/line.js';
import { btn, list, plural, row, section } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { grindBtn } from '../parts/grind-link.js';
import { finNote, planNextBtn } from '../parts/plan-next.js';
import { solved } from '../parts/question.js';
import { themeRows } from '../parts/themes.js';
import { marks20 } from './review.js';
import { routeNext } from './route.js';

function headline() {
  const r = ses.results, ok = r.filter(x => x.ok).length, sk = r.filter(x => x.skipped).length;
  if (ses.mode !== 'exam') return [r.length ? `${ok} de ${r.length - sk} certas` : 'Lição feita', sk ? plural(sk, 'saltada', 'saltadas') : ''];
  const blank = ses.items.length - (r.length - sk), bad = r.length - sk - ok - (ses.half || 0), cost = ses.penalty / ses.items.length * 20;
  return [`${marks20(ses.grade)} valores`, [plural(ok, 'certa', 'certas'), ses.half && `${ses.half} a metade`, plural(bad, 'errada', 'erradas'), `${blank} em branco`].filter(Boolean).join(', ') + (ses.penalty ? `. Os erros tiraram ${marks20(cost)}.` : '')];
}
// for a round of one exam type: what it still needs
function typeNote() {
  const s = SKBYID[ses.skill]; if (!s) return ''; const r = readiness(ses.skill), w = [r.left && `faltam ${plural(r.left, 'pergunta', 'perguntas')}`, r.bdLeft && 'faltam os diagramas', r.pbLeft && 'falta o problema-chave, sozinho'].filter(Boolean);
  return `<p class="lead">${esc(s.label)}: ${r.state === 'ready' ? 'pronto' : w.join(', ') || 'a treinar'}.</p>`;
}
export function Results() {
  const r = ses.results, exam = ses.mode === 'exam', wrong = r.filter(x => !x.ok && !x.skipped), sk = r.filter(x => x.skipped), lvl = ses.level, up = lvl && lvl < LEVELS.length && !ses.nextWasOpen && unlocked(lvl + 1), [big, sub] = headline();
  const items = ses.items.filter(x => x.kind === 'q').map(x => { const y = r.find(z => z.item === x); return { s: !y ? 'todo' : y.skipped ? 'skip' : y.ok ? 'ready' : 'bad' }; });
  // the first one is the main button
  const acts = [
    ses.planKey && ['plan'], ses.rec && ['Rever o exame', 'examOpen', { d: ses.rec }], wrong.length && [wrong.length === 1 ? 'Repetir a errada' : `Repetir as ${wrong.length} erradas`, 'retryWrong'],
    sk.length && [exam ? 'Fazer as que ficaram em branco' : sk.length === 1 ? 'Fazer a saltada' : `Fazer as ${sk.length} saltadas`, 'retrySkipped'], up && [`Ir para o nível ${lvl + 1}`, 'level', { n: lvl + 1, t: ses.topic || '' }],
    ses.mode === 'route' && routeNext(), ses.skill && ['Outra ronda', 'skill', { k: ses.skill }], lvl && !up && ['Outra ronda', 'level', { n: lvl, t: ses.topic || '' }], !ses.planKey && ['Início', 'home']].filter(Boolean);
  const doing = acts.slice(0, 4).map(([l, a, d], i) => l === 'plan' ? planNextBtn(true) : btn(l, a, d, i ? '' : 'primary big')).join('') + (ses.skill && acts.length < 4 ? grindBtn(ses.skill) : '');
  const TH = ses.rec && examRec(ses.rec) ? examThemes(examRec(ses.rec)) : [];
  return `<main class="page narrow"><section class="hero"><h1>${big}</h1>${items.length ? line(items, big, 'thick') : ''}${sub ? `<p class="lead">${sub}</p>` : ''}${typeNote()}${up ? `<p class="lead">Abriste o nível ${lvl + 1}.</p>` : ''}${ses.mode === 'final' ? finNote(r) : ''}
      <div class="do">${doing}</div>${ses.xp ? `<p class="muted">+${ses.xp} XP</p>` : ''}</section>
    ${exam && opList().length ? section('Perguntas abertas', list([row({ act: 'view', data: { v: 'opens' }, title: 'Treinar uma', sub: esc(examCfg().open || '') })])) : ''}
    ${TH.length ? section('Temas para rever', themeRows(TH, true)) : ''}
    ${wrong.length ? section('O que falhaste', `<ul class="rows">${wrong.map(x => solved(BYID[x.id])).join('')}</ul>`) : ''}</main>`;
}
const again = pick => start('retry', { ids: ses.results.filter(pick).map(r => r.id), examGrading: ses.mode === 'exam' || ses.examGrading });
on({ retryWrong: () => again(r => !r.ok && !r.skipped), retrySkipped: () => again(r => r.skipped) });
