import { courseProgress } from '../../app/catalog.js';
import { go } from '../../app/navigation.js';
import { sesSaved } from '../../app/session.js';
import { C, G, openCourse, REG, save } from '../../app/store.js';
import { on } from '../kit/actions.js';
import { line, share } from '../kit/line.js';
import { btn, list, page } from '../kit/page.js';
import { esc } from '../kit/text.js';

// The next test of a course, from its settings (undefined when there is no date ahead)
function nextTest(c) {
  const s = (G.c[c.id] || {}).settings || {}, t = (c.parts || []).some(p => p.id === s.part) ? (s.partDates || {})[s.part] : s.testDate;
  const day = t && new Date(t + 'T09:00:00'), n = day ? Math.ceil((day - Date.now()) / 864e5) : NaN;
  return n >= 0 ? { n, d: day.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) } : undefined;
}
const inDays = n => n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `${n} dias`;
export function Courses() {
  const all = REG.order.map(id => REG.courses[id]).filter(c => c.topics).map(c => ({ c, p: courseProgress(c), t: nextTest(c) }));
  const started = all.some(({ c }) => G.c[c.id] && Object.keys(G.c[c.id].stats || {}).length), K = C && sesSaved();
  const item = ({ c, p, t }) => `<li><button type="button" class="row-btn course" data-act="openC" data-id="${esc(c.id)}">
    <span class="course-id"><b>${esc(c.code)}</b><span>${esc(c.name)}${c.group ? ` (${esc(c.group.title || c.group.id)})` : ''}</span></span>
    ${started ? `<span class="course-p">${line(share(p.done, p.total))}<span class="row-s">${p.done} de ${p.total} certas</span></span><span class="course-t">${t ? `<span>${inDays(t.n)}</span><span class="row-s">${t.d}</span>` : '<span class="row-s">Sem data</span>'}</span>`
    : `<span class="row-e">${p.total} perguntas</span>`}</button></li>`;
  if (!started) return page('Por que cadeira queres começar?', `${list(all.map(item), 'courses')}<p class="muted">Já estudaste noutro dispositivo? <button type="button" class="link" data-act="sync">Trazer o progresso</button></p>`, { cls: 'narrow' });
  all.sort((a, b) => (a.t ? a.t.n : 1e9) - (b.t ? b.t.n : 1e9));   // the nearest test first
  const nq = K ? K.items.filter(x => x.kind === 'q').length : 0;
  return `<main class="page mid">${K ? `<section class="resume"><div><h1>Continua onde paraste</h1><p class="lead">${esc(C.code)}, ${esc(K.title)}${nq ? `, ${K.results.length} de ${nq}` : ''}</p></div>${btn('Continuar', 'sesResume', {}, 'primary big')}</section>` : ''}
    <section class="sec">${K ? '<h2>Cadeiras</h2>' : '<h1>Cadeiras</h1>'}${list(all.map(item), 'courses')}</section></main>`;
}
on({ openC(d) { if (openCourse(d.id)) { save(); go('home'); } } });
