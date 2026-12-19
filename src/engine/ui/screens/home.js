import { bdPartList } from '../../app/builds.js';
import { rcDone, rcMode, rcSkip, rcStart, recapItems, warmPool } from '../../app/daily.js';
import { GR_ROUND, grindDue } from '../../app/grind.js';
import { renderView, view } from '../../app/navigation.js';
import { hoursRange, minRange, perDayRange, PLAN_MIN, taskMin } from '../../app/pace.js';
import { planFor, planRun } from '../../app/plan.js';
import { readySummary } from '../../app/readiness.js';
import { curPart, hasCalc, noCalcNow, noPaper, setNoPaper, setTestDate, testDate } from '../../app/scope.js';
import { sesResume, sesSaved } from '../../app/session.js';
import { C, S, save, SKILLS, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { line } from '../kit/line.js';
import { btn, list, plural, row, section, seg } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { readyLine } from '../parts/ready-line.js';

/* Hoje: what to do now, what comes after it today, and how the exam is going. Which tasks and why: app/plan.js. */
// what the pace moved to the end: the lessons outside every type as one entry, then each type
const laterNames = later => [...(later.some(c => c.k.startsWith('base:')) ? ['teoria que não sai no exame'] : []), ...later.filter(c => !c.k.startsWith('base:')).map(c => esc(c.label))];
function paceText(P, per) {
  if (P.d === null) return 'Com a data, o plano divide o que falta pelos dias.';
  if (P.d < 1) return P.d === 0 ? '' : 'Muda a data se houver outro.';
  if (!P.later.length) return `${hoursRange(P.total)} de estudo. Chegam ${perDayRange(P.need)} por dia.`;
  const L = laterNames(P.later), rest = L.length - 2;
  return `${hoursRange(P.total)} de estudo, ${perDayRange(P.need)} por dia. Com ${per} min fica para o fim: ${L.slice(0, 2).join('; ')}${rest > 0 ? ` e mais ${rest}` : ''}.${P.fit ? ` Com ${P.fit} min dá tudo.` : ''}`;
}
const countdown = (d, name) => d === null ? `Quando é o ${name}?` : d < 0 ? `O ${name} já passou` : d === 0 ? `O ${name} é hoje` : d === 1 ? `O ${name} é amanhã` : `Faltam ${d} dias`;
function Side(P) {
  const per = S.settings.minDay || 30, parts = C.parts || [], np = noCalcNow() || (noPaper() && !hasCalc()), name = esc(curPart() ? curPart().label : 'exame'), pace = paceText(P, per);
  return `<aside class="side"><h2>${countdown(P.d, name)}</h2>
    <label class="field"><span>Data do ${name}</span><input type="date" id="testDate" value="${esc(testDate())}"></label>${pace ? `<p>${pace}</p>` : ''}
    ${parts.length > 1 ? `<div class="field"><span>Matéria</span>${seg('Matéria', [...parts.map(p => ({ act: 'part', data: { k: p.id }, label: esc(p.label), on: S.settings.part === p.id, off: !p.topics.length })), { act: 'part', data: { k: 'all' }, label: 'Tudo', on: S.settings.part === 'all' }])}</div>` : ''}
    <div class="field"><span>Minutos por dia</span>${seg('Minutos por dia', PLAN_MIN.map(m => ({ act: 'minDay', data: { k: m }, label: m, on: per === m })))}</div>
    ${hasCalc() || bdPartList().length ? `<label class="check"><input type="checkbox" id="noPaper" ${np ? 'checked' : ''}> Estou sem papel</label>` : ''}</aside>`;
}
// the optional extras of the day: the warm-up, the review of the day, and the type left alone for longest
function optional(done) {
  const one = (title, sub, act) => `<li class="item"><div class="item-main"><span class="row-t">${title}</span><span class="row-s">${sub}</span></div><div class="item-do">${act}</div></li>`;
  const daily = k => { const n = k === 'warm' ? warmPool().length : recapItems().length; if (!n || rcDone(k)) return '';
    const b = (m, t) => btn(t, 'rcGo', { k, m }, rcMode(k) === m ? '' : 'text');
    return one(k === 'warm' ? 'Aquecimento' : 'Rever o dia', k === 'warm' ? `${plural(n, 'pergunta', 'perguntas')} que já acertaste` : `${plural(n, 'coisa', 'coisas')} de hoje`, `${b('do', 'Fazer')}${b('read', 'Ler')}${btn('Hoje não', 'rcSkip', { k }, 'text')}`); };
  const x = grindDue(), g = x ? one(`Grind: ${esc(x.g.name)}`, `Há ${plural(x.days, 'dia', 'dias')} sem treinar`, `<button type="button" class="btn" data-gr="go" data-k="${esc(x.g.id)}" data-n="${GR_ROUND}">Fazer ${GR_ROUND}</button>${btn('Hoje não', 'rcSkip', { k: 'grind' }, 'text')}`) : '';
  const L = [done ? '' : daily('warm'), g, daily('recap')].filter(Boolean);
  return L.length ? section('Opcional', `<ul class="rows">${L.join('')}</ul>`) : '';
}
const taskRow = ([t, i]) => row({ act: 'planGo', data: { i }, title: esc(t.label), sub: esc(t.why || ''), end: minRange(taskMin(t)) });
function ReadyStrip() {
  const RS = SKILLS.length ? readySummary() : null; if (!RS || !RS.rows.length) return '';
  return section(`${RS.ready} de ${RS.rows.length} tipos de problema prontos`, readyLine(RS, true), btn('Ver o que falta', 'tab', { k: 'exam' }, 'text'));
}
export function Home() {
  const p = planFor(!!view.planMore), K = sesSaved(), np = noCalcNow() || (noPaper() && !hasCalc()), over = p.done && !view.planMore;
  const total = `<span class="muted">${minRange(p.min)} ao todo</span>`, h1 = (t, lead) => `<h1>${t}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}`;
  let hero, then = p.list.map((t, i) => [t, i]);
  if (K) {   // a round left half way comes before anything else
    const qs = K.items.filter(x => x.kind === 'q'), n = K.results.length; then = then.filter(([t]) => t.kind !== 'resume');
    hero = `${h1(`Continua: ${esc(K.title.replace(/^(Aprender e treinar|Aprender|Treinar|Rever o tema): /, ''))}`, qs.length ? `${n} de ${qs.length} respondidas` : '')}
      ${qs.length ? line(qs.map((x, i) => { const r = K.results[i]; return { s: r ? r.skipped ? 'skip' : r.ok ? 'ready' : 'bad' : i === n ? 'now' : 'todo' }; }), '', 'short') : ''}
      <div class="do">${btn('Continuar', 'sesResume', {}, 'primary big')}${btn('Descartar', 'sesDrop', {}, 'text')}</div>`;
  } else if (np && !p.next) hero = h1('Sem papel, por hoje é tudo', `O que falta precisa de ${hasCalc() ? 'contas' : 'desenhos'}.`);
  else if (over) {
    hero = `${h1('Por hoje está feito', `${p.spent >= 1 ? `Estudaste ${Math.round(p.spent)} min. ` : ''}${p.next ? `Amanhã: ${esc(p.next.label)}.` : ''}`)}<div class="do">${btn('Fazer mais', 'planMore', {}, 'big')}</div>`;
  } else if (then.length) {
    const [t] = then.shift();
    hero = `${h1(esc(t.label), esc(t.why || ''))}<div class="do">${btn(t.half ? 'Continuar' : 'Começar', 'planGo', { i: 0 }, 'primary big')}<span class="muted">${minRange(taskMin(t))}</span></div>`;
  } else hero = h1('Está tudo feito');
  return `<main class="page today"><div class="cols"><div class="col"><section class="hero">${hero}</section>${!over && then.length ? section('Depois, hoje', list(then.map(taskRow)), total) : ''}${optional(p.done)}</div>${Side(p.P)}</div>${ReadyStrip()}</main>`;
}
on({
  planGo: d => planRun(+d.i, !!view.planMore), planMore() { view.planMore = true; renderView(); },
  minDay(d) { S.settings.minDay = +d.k; save(); renderView(); },
  part(d) { S.settings.part = d.k; S.settings.topics = Object.keys(TOPICS); save(); renderView(); },
  rcGo: d => rcStart(d.k, d.m), rcSkip: d => rcSkip(d.k),
  sesResume: () => sesResume(), sesDrop() { S.sesCur = null; save(); renderView(); },
});
document.addEventListener('change', ev => { const t = ev.target;
  if (t.id === 'testDate') { setTestDate(t.value); save(); renderView(); }
  // the box shows "no calculations now", whichever switch turned it on; off turns both off
  if (t.id === 'noPaper') { if (noCalcNow()) { setNoPaper(false); if (S.settings.calcMode === 'theory') { S.settings.calcMode = 'all'; save(); } } else setNoPaper(t.checked); renderView(); } });
