import { SKILL_FOCUS } from '../../domain/constants.js';
import { bdDone, bdPartList } from '../../app/builds.js';
import { pastGroups, pastList, skillAt } from '../../app/catalog.js';
import { renderView, view } from '../../app/navigation.js';
import { opDone, opList } from '../../app/open.js';
import { pbTypes } from '../../app/problems.js';
import { readySummary } from '../../app/readiness.js';
import { examCfg, forWhat, openBook } from '../../app/scope.js';
import { start } from '../../app/session.js';
import { S, SKILLS, TOPICS } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { legend, line } from '../kit/line.js';
import { btn, page, plural, section } from '../kit/page.js';
import { esc } from '../kit/text.js';
import { grindRow } from '../parts/grind-link.js';
import { readyLine } from '../parts/ready-line.js';

/* Exame: how ready you are, the ways to prepare, and the types of problem still to do. */
const FIRST = 5;   // types shown before "Ver todos"
const seenLine = s => { const P = pastList(), seen = s.seen || []; if (!P.length || P.length > 12) return seen.length ? `Saiu em ${seen.length}` : '';
  return line([...P].reverse().map(k => ({ s: seen.includes(k) ? 'ready' : 'todo', t: k })), `Saiu em ${seen.length} de ${P.length} exames`, 'mini'); };
const missing = r => [r.need ? `${r.done} de ${r.need}` : '', r.pend ? `${r.pend} por rever` : '', r.bdLeft ? plural(r.bdLeft, 'diagrama', 'diagramas') : '', !r.left && r.pbLeft ? 'falta o problema-chave' : ''].filter(Boolean).join(', ');
const typeBtn = (s, r, kind) => r.state === 'ready' ? btn('Rever', 'skill', { k: s.id }) : !r.left && r.bdLeft ? btn('Diagramas', 'view', { v: 'builds' }, kind) : !r.left && r.pbLeft ? btn('Problema', 'pbGo', { k: r.pb.id }, kind)
  : btn(r.left <= SKILL_FOCUS ? `Fazer ${r.left}` : 'Treinar', 'skill', { k: s.id }, kind);
const STATES = { now: 'A seguir', ready: 'Pronto', training: 'A treinar', todo: 'Por começar' };
const typeRow = next => ({ s, r }) => { const st = next && s.id === next.id ? 'now' : r.state, g = grindRow(s.id);
  return `<li class="type"><i class="dot ${st}" role="img" aria-label="${STATES[st]}" title="${STATES[st]}"></i><div class="type-n"><span class="row-t">${esc(s.label)}</span>${g ? `<span class="row-s">${g}</span>` : ''}</div>
    <div class="type-s">${seenLine(s)}</div><span class="type-q">${missing(r)}</span>${typeBtn(s, r, st === 'now' ? 'primary' : '')}</li>`; };
const examFacts = X => [`${X.n} perguntas`, `${X.min} min`, X.book ? 'com consulta' : '', X.penalty ? 'errada desconta' : X.partial ? 'meia certa vale metade' : ''].filter(Boolean).join(', ');
function tiles(has) {
  const PG = pastGroups().length, PB = pbTypes(), BD = bdPartList(), OP = opList(), solvedPb = p => S.prob.t[p.id] && S.prob.t[p.id].done;
  const L = [['Exame simulado', examFacts(examCfg()), 'mode', 'k="exam'], PG && ['Exames anteriores', plural(PG, 'exame', 'exames'), 'view', 'v="past'], PB.length && ['Problemas-chave', `${PB.filter(solvedPb).length} de ${PB.length} feitos`, 'view', 'v="prob'],
    BD.length && ['Oficina de diagramas', `${BD.filter(bdDone).length} de ${BD.length} feitos`, 'view', 'v="builds'], OP.length && ['Perguntas abertas', `${OP.filter(opDone).length} de ${OP.length} feitas`, 'view', 'v="opens'], has && ['Cábula', openBook() ? 'Para imprimir e levar' : 'Para rever na véspera', 'view', 'v="sheet']];
  return `<section class="tiles" aria-label="Preparar o exame">${L.filter(Boolean).map(([t, s, act, d]) => `<button type="button" class="tile" data-act="${act}" data-${d}"><b>${t}</b><span>${s}</span></button>`).join('')}</section>`;
}
export function Exam() {
  const RS = SKILLS.length ? readySummary() : null; if (!RS || !RS.rows.length) return page(`Preparar ${esc(forWhat())}`, tiles(false));
  const rank = x => RS.next && x.s.id === RS.next.id ? 0 : x.r.state === 'training' ? 1 : 2, one = typeRow(RS.next), ul = L => `<ul class="rows types">${L.map(one).join('')}</ul>`;
  const left = RS.rows.filter(x => x.r.state !== 'ready').sort((a, b) => rank(a) - rank(b) || skillAt(a.s) - skillAt(b.s)), all = !!view.all;
  const body = all ? Object.entries(TOPICS).map(([t, T]) => { const L = RS.rows.filter(x => x.s.t === t).sort((a, b) => b.w - a.w); return L.length ? `<h3 class="types-t">${esc(T.label)}</h3>${ul(L)}` : ''; }).join('') : ul(left.slice(0, FIRST));
  const rule = `<details class="fold"><summary>Quando é que um tipo fica pronto?</summary><p>Quando acertares as perguntas de exame desse tipo e mais algumas, sem erros por rever${RS.rows.some(x => x.r.pb) ? ', e resolveres sozinho o problema-chave, se houver' : ''}${bdPartList().length ? ', e fizeres os diagramas no papel' : ''}.</p></details>`;
  return `<main class="page"><section class="hero wide"><h1>${Math.round(RS.pct * 100)}% pronto para ${esc(forWhat())}</h1><p class="lead">${RS.ready} de ${RS.rows.length} tipos de problema prontos</p>${readyLine(RS, false)}${legend()}</section>
    ${tiles(true)}${section(all ? 'Todos os tipos' : left.length ? 'O que falta' : 'Está tudo pronto', body + rule, all || RS.rows.length > Math.min(FIRST, left.length) ? btn(all ? 'Mostrar menos' : `Ver todos (${RS.rows.length})`, 'typesAll', {}, 'text') : '')}</main>`;
}
on({ typesAll() { view.all = !view.all; renderView(); }, skill: d => start('skill', { k: d.k }), mode: d => start(d.k) });
