import { UNLOCK } from '../../domain/constants.js';
import { isReserved } from '../../domain/questions.js';
import { extraApi, isCore, mastery, openInTopic, suppPool, unlocked } from '../../app/catalog.js';
import { go, renderView, toast, view } from '../../app/navigation.js';
import { readySummary } from '../../app/readiness.js';
import { calcMode, hasCalc, partTopics, setNoPaper } from '../../app/scope.js';
import { start } from '../../app/session.js';
import { BANK, C, LESSONS, LEVELS, S, save, SKILLS, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { glyph } from '../kit/icons.js';
import { line, share } from '../kit/line.js';
import { btn, list, plural, row, section, seg } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { courseLabs } from '../parts/labs.js';

/* Matéria: the course by topic (its lessons, then rounds by level) and, below, what covers the whole course. */
const lessonsOf = t => LESSONS.filter(l => l.t === t), wasRead = l => !!(S.seenL || {})[l.id], unread = t => lessonsOf(t).filter(l => !wasRead(l));
// opens on the topic of the next exam type, or the first one with lessons to read
function firstTopic(ts) { const RS = SKILLS.length ? readySummary() : null, n = RS && RS.next && RS.next.t; return ts.includes(n) ? n : ts.find(t => unread(t).length) || ts[0]; }
const topicNav = (ts, t) => `<nav class="topics" aria-label="Temas"><label><span class="sr">Tema</span><select id="topicSel">${ts.map(k => `<option value="${k}" ${k === t ? 'selected' : ''}>${esc(TOPICS[k].short)}</option>`).join('')}</select></label>
  <ul>${ts.map(k => { const L = lessonsOf(k), un = unread(k); return `<li><button type="button" data-act="topicGo" data-k="${k}" ${k === t ? 'aria-current="true"' : ''}><span>${esc(TOPICS[k].short)}</span>${line(L.map(l => ({ s: wasRead(l) ? 'ready' : k === t && l === un[0] ? 'now' : 'todo' })), `${L.length - un.length} de ${L.length} lições lidas`)}</button></li>`; }).join('')}</ul></nav>`;
function levelList(t) {
  return LEVELS.map(l => { const m = mastery(l.n, [t]), open = openInTopic(l.n, t); if (!m.total) return '';
    return `<li><button type="button" class="level" data-act="level" data-n="${l.n}" data-t="${t}" ${open ? '' : 'aria-disabled="true"'}>${line(share(m.done, m.total))}<span class="row-t">${l.n}. ${esc(l.t)}${open ? '' : glyph('lock')}</span><span class="row-s">${open ? `${m.done} de ${m.total}` : `Abre com ${Math.round(UNLOCK * 100)}% do nível ${l.n - 1}`}</span></button></li>`; }).join('');
}
function wholeCourse() {
  const api = extraApi(), R = C.route, nS = suppPool().length, nF = Object.keys(C.formulas || {}).length;
  return [
    R && R.stops && R.stops.length ? row({ act: 'view', data: { v: 'routepick' }, title: esc(R.title || 'Percurso do exame'), end: plural(R.stops.length, 'parte', 'partes') }) : '',
    ...courseLabs().map(x => `<li><button type="button" class="row-btn" data-gl="open" data-k="${esc(x.id)}"><span class="row-main"><span class="row-t">${esc(x.title)}</span><span class="row-s">${esc(x.desc)}</span></span></button></li>`),
    ...(C.extras || []).filter(x => !x.hide || !x.hide(api)).map(x => row({ act: 'extra', data: { k: x.id }, title: esc(x.title), sub: esc(x.desc), end: esc(x.meta ? x.meta(api) : '') })),
    nF ? row({ act: 'view', data: { v: 'formulas' }, title: 'Formulário', end: plural(nF, 'fórmula', 'fórmulas') }) : '',
    nS ? row({ act: 'mode', data: { k: 'supp' }, title: 'Suplementares', sub: 'Matéria que ainda não saiu em exame', end: plural(nS, 'pergunta', 'perguntas') }) : '',
  ].filter(Boolean);
}
export function Matter() {
  const ts = partTopics().filter(t => lessonsOf(t).length || BANK.some(q => q.t === t && !isReserved(q))), t = ts.includes(view.t) ? view.t : firstTopic(ts), L = lessonsOf(t), un = unread(t), lv = levelList(t), W = wholeCourse();
  const nq = BANK.filter(q => q.t === t && !isReserved(q) && isCore(q)).length, kinds = [['all', 'Tudo'], ['theory', 'Só teoria'], ['math', 'Só contas']];
  return `<main class="page matter"><div class="cols rev">${topicNav(ts, t)}<div class="col">
    <section class="hero"><h1>${esc(TOPICS[t].label)}</h1><p class="lead">${[L.length && plural(L.length, 'lição', 'lições'), plural(nq, 'pergunta', 'perguntas')].filter(Boolean).join(', ')}</p>
      ${un.length ? `<div class="do">${btn(un.length === L.length ? 'Aprender' : `Aprender o que falta (${un.length})`, 'learn', { k: t }, 'primary big')}</div>` : ''}</section>
    ${L.length ? section('Lições', list(L.map(l => row({ act: 'read', data: { id: l.id }, mark: wasRead(l) ? 'ready' : l === un[0] ? 'now' : 'todo', title: esc(l.title), end: wasRead(l) ? 'Lida' : '' })))) : ''}
    ${lv ? section('Praticar', `<ul class="levels">${lv}</ul>`, hasCalc() ? seg('Que perguntas mostrar', kinds.map(([k, l]) => ({ act: 'calcMode', data: { k }, label: l, on: calcMode() === k }))) : '') : ''}
    ${W.length ? section('Toda a matéria', list(W)) : ''}</div></div></main>`;
}
on({
  topicGo(d) { view.t = d.k; renderView(); }, view: d => go(d.v), extra: d => start('extra', { extra: d.k }),
  learn(d) { const un = unread(d.k).map(l => l.id); start('learn', { topic: d.k, les: un.length ? un : undefined }); },   // only what is left to read
  level(d) { const n = +d.n; if (!(d.t ? openInTopic(n, d.t) : unlocked(n))) { toast(`Precisas de ${Math.round(UNLOCK * 100)}% do nível ${n - 1}.`); return; } start('level', { level: n, topic: d.t }); },
  calcMode(d) { S.settings.calcMode = d.k; setNoPaper(false); save(); renderView(); },
});
document.addEventListener('change', ev => { if (ev.target.id === 'topicSel') { view.t = ev.target.value; renderView(); } });
